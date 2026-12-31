# GitHub Actions Continuous Deployment (CD) Guide

This document describes the automated deployment pipeline for **MyLex** on AWS (`eu-south-2`), implemented in [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml). It covers the full setup phases, EC2 memory safeguards, day-to-day operational workflows, and maintenance rules.

---

## 1. Pipeline Overview

Every `push` (including pull request merges) to `main`—or a manual `workflow_dispatch` run—triggers the `Deploy to AWS` workflow:

```mermaid
flowchart LR
    Push["Push / Merge to main"] --> Tests["test-backend (pytest) + test-frontend (lint, vitest, build)"]
    Tests -->|"All passed"| Filter["detect-changes (dorny/paths-filter)"]
    Filter -->|"backend/** changed"| Back["deploy-backend: Build & Push ECR (SHA + latest) -> SSM Deploy on EC2 + /health check"]
    Filter -->|"frontend/** changed"| Front["deploy-frontend: Vite Build (VITE_*) -> S3 Sync -> CloudFront Invalidation /*"]
```

Key design choices:
- **OIDC authentication (`aws-actions/configure-aws-credentials@v4`)**: Uses short-lived AWS STS tokens instead of static `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` secrets.
- **AWS Systems Manager (`ssm:SendCommand`)**: Deploys to the EC2 instance without opening SSH port `22` or storing SSH private keys in GitHub.
- **Concurrency guard (`deploy-production`, `cancel-in-progress: false`)**: Queues consecutive merges to `main` instead of cancelling an active deployment mid-flight.
- **Path filtering (`dorny/paths-filter@v3`)**: Avoids restarting the EC2 container on frontend-only changes and avoids invalidating CloudFront on backend-only changes. Manual `workflow_dispatch` runs deploy both.

---

## 2. Implementation Phases

### Phase 1: GitHub Branch Protection (`main`)
Configure GitHub **Settings -> Branches / Rulesets -> `main`**:
1. Enable **Require a pull request before merging**.
2. Enable **Require status checks to pass before merging** and require the checks from [`.github/workflows/ci.yml`](../.github/workflows/ci.yml):
   - `Backend (Pytest)`
   - `Frontend (Lint, Test & Build)`

This prevents unreviewed or failing code from entering `main`, while `deploy.yml` also re-runs both test suites before deploying as a defense-in-depth safeguard.

### Phase 2: AWS IAM OIDC Provider and Least-Privilege Role

1. **Create the OIDC Identity Provider** (once per AWS account, under **IAM -> Identity providers -> Add provider**):
   - **Provider type**: `OpenID Connect`
   - **Provider URL**: `https://token.actions.githubusercontent.com`
   - **Audience**: `sts.amazonaws.com`

2. **Create the IAM Policy (`MyLexGitHubDeployPolicy`)** scoped to `eu-south-2` resources:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "ECRAuth",
         "Effect": "Allow",
         "Action": ["ecr:GetAuthorizationToken"],
         "Resource": "*"
       },
       {
         "Sid": "ECRPushMylexBackend",
         "Effect": "Allow",
         "Action": [
           "ecr:BatchCheckLayerAvailability",
           "ecr:GetDownloadUrlForLayer",
           "ecr:BatchGetImage",
           "ecr:InitiateLayerUpload",
           "ecr:UploadLayerPart",
           "ecr:CompleteLayerUpload",
           "ecr:PutImage"
         ],
         "Resource": "arn:aws:ecr:eu-south-2:<ACCOUNT_ID>:repository/mylex-backend"
       },
       {
         "Sid": "S3FrontendDeploy",
         "Effect": "Allow",
         "Action": ["s3:ListBucket"],
         "Resource": "arn:aws:s3:::<S3_FRONTEND_BUCKET>"
       },
       {
         "Sid": "S3FrontendObjects",
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:DeleteObject"],
         "Resource": "arn:aws:s3:::<S3_FRONTEND_BUCKET>/*"
       },
       {
         "Sid": "CloudFrontFrontendInvalidate",
         "Effect": "Allow",
         "Action": ["cloudfront:CreateInvalidation"],
         "Resource": "arn:aws:cloudfront::<ACCOUNT_ID>:distribution/<CF_FRONTEND_DIST_ID>"
       },
       {
         "Sid": "SSMRunDeployOnEC2",
         "Effect": "Allow",
         "Action": ["ssm:SendCommand"],
         "Resource": [
           "arn:aws:ec2:eu-south-2:<ACCOUNT_ID>:instance/<EC2_INSTANCE_ID>",
           "arn:aws:ssm:eu-south-2::document/AWS-RunShellScript"
         ]
       },
       {
         "Sid": "SSMCheckCommandStatus",
         "Effect": "Allow",
         "Action": ["ssm:GetCommandInvocation"],
         "Resource": "*"
       }
     ]
   }
   ```

3. **Create the IAM Role (`GitHubActionsMyLexDeployRole`)**:
   - **Trusted entity type**: `Web identity` (`token.actions.githubusercontent.com`, audience `sts.amazonaws.com`).
   - Attach `MyLexGitHubDeployPolicy`.
   - Set the **Trust policy** `sub` condition to match the GitHub `production` environment:
     ```json
     {
       "Version": "2012-10-17",
       "Statement": [
         {
           "Effect": "Allow",
           "Principal": {
             "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
           },
           "Action": "sts:AssumeRoleWithWebIdentity",
           "Condition": {
             "StringEquals": {
               "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
               "token.actions.githubusercontent.com:sub": "repo:<GITHUB_OWNER>/<GITHUB_REPO>:environment:production"
             }
           }
         }
       ]
     }
     ```
   - Verify in **AWS Systems Manager -> Fleet Manager** (`eu-south-2`) that the EC2 instance status is **Online**.

### Phase 3: GitHub Environment (`production`)
Configure **Settings -> Environments -> `production`** in GitHub:
- **Deployment branches and tags**: Restrict to **Selected branches and tags -> `main`**.
- **Environment secrets**:
  - `AWS_ROLE_ARN`: `arn:aws:iam::<ACCOUNT_ID>:role/GitHubActionsMyLexDeployRole`
- **Environment variables**:
  - `AWS_REGION`: `eu-south-2`
  - `ECR_REPOSITORY`: `mylex-backend`
  - `EC2_INSTANCE_ID`: EC2 instance ID (`i-...`)
  - `S3_FRONTEND_BUCKET`: Frontend S3 bucket name (short name, no `s3://` or ARN)
  - `CF_FRONTEND_DIST_ID`: Frontend CloudFront distribution ID
  - `VITE_API_URL`: Backend CloudFront HTTPS URL (no trailing slash)
  - `VITE_ASSETS_CDN_URL`: Frontend CloudFront HTTPS URL (no trailing slash)
  - `VITE_GOOGLE_CLIENT_ID`: Google OAuth Client ID

Backend runtime secrets (`DATABASE_URL`, `SECRET_KEY`, `OPENAI_API_KEY`, Stripe/Resend keys) remain exclusively in `/home/ec2-user/.env.prod` on the EC2 instance.

### Phase 4: Deployment Workflow Details

#### Backend (`deploy-backend`)
1. Builds `backend/Dockerfile` and pushes to ECR tagged with both `${{ github.sha }}` and `latest`.
2. Sends an `AWS-RunShellScript` command via `aws ssm send-command` to the EC2 instance:
   - Records the current container image (`PREV_IMAGE`) for rollback.
   - Logs in to ECR with `sudo docker login` and pulls the new `${{ github.sha }}` image.
   - Removes `mylex-api` and starts a new container with `--env-file /home/ec2-user/.env.prod` (which runs `alembic upgrade head` via `backend/entrypoint.sh`).
   - Polls `http://localhost:8000/health` (15 attempts, 4 seconds apart).
   - **Automatic rollback**: If `/health` does not return `200`, prints the last 60 log lines, restores `PREV_IMAGE`, and exits with code `1` so GitHub Actions marks the deployment as failed.
   - Prunes dangling images (`sudo docker image prune -f`) on success.

#### Frontend (`deploy-frontend`)
1. Runs `npm ci` and `npm run build` in `frontend/` with `VITE_*` variables injected from GitHub Environment variables.
2. Syncs `frontend/dist/assets` with `--cache-control "public,max-age=31536000,immutable"` and the remaining files (`index.html`, etc.) with `--cache-control "no-cache,no-store,must-revalidate"`.
3. Invalidates `/*` on the frontend CloudFront distribution.

### EC2 Swap Safeguard (`t3.micro`)
Because `t3.micro` has 1 GB of physical RAM and Uvicorn runs with `--workers 2`, memory spikes during `docker pull` or `alembic upgrade head` can trigger the Linux OOM Killer. A 1 GB swap file (`/swapfile`) on the EC2 instance acts as an overflow buffer:

```bash
free -h
sudo dd if=/dev/zero of=/swapfile bs=128M count=8 status=progress
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-swap.conf
sudo sysctl --system
```

---

## 3. Day-to-Day Deployment Workflow

### Standard Feature or Fix
1. Create a branch from `develop` or `main` and commit using Conventional Commits (`feat(...)`, `fix(...)`, `ci(...)`, etc.).
2. Open a Pull Request targeting `main`. `.github/workflows/ci.yml` runs `pytest`, `npm run lint`, `npm test -- --run`, and `npm run build`.
3. Once checks pass and the PR is merged into `main`, `.github/workflows/deploy.yml` runs automatically.
4. Only the changed component (`backend/` and/or `frontend/`) is deployed. Monitor progress in **GitHub -> Actions -> Deploy to AWS**.

### Manual Deployment or Re-deploy
To redeploy both backend and frontend without a new commit:
- Go to **GitHub -> Actions -> Deploy to AWS -> Run workflow** on branch `main`.

### Changing Backend Runtime Environment Variables
If you only need to update a value in `/home/ec2-user/.env.prod`:
1. Connect via **EC2 -> Connect -> Session Manager**.
2. Edit `/home/ec2-user/.env.prod`.
3. Recreate `mylex-api` (remember `docker restart` does not reload `--env-file`):
   ```bash
   sudo docker rm -f mylex-api
   sudo docker run -d --name mylex-api --restart always -p 8000:8000 --env-file /home/ec2-user/.env.prod <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest
   ```

### Manual Rollback
If a deployment succeeds healthchecks but introduces a functional regression:
1. Revert the merge commit on `main` (`git revert -m 1 <merge-sha>`) and push to `main`—the pipeline will build and deploy the reverted state cleanly.
2. For an emergency backend-only rollback on EC2, pull a previous commit SHA tag from ECR and recreate `mylex-api` (provided any Alembic migrations were backward-compatible).

---

## 4. Operational Considerations & Maintenance

- **ECR Lifecycle Policy (Free Tier limit)**: ECR Free Tier includes 500 MB/month. Configure a Lifecycle Policy on `mylex-backend` in AWS ECR to keep only the last 3 to 5 images (`Image count more than 5 -> Expire`).
- **New backend environment variables**: If a PR introduces a new required variable in `backend/app/core/config.py`, add it to `/home/ec2-user/.env.prod` on EC2 **before** merging to `main`.
- **New audio assets**: Changes under `backend/app/data/exam_audio/` or `theory_audio/` are not synced by `deploy-frontend`. Upload new `.mp3` files to the audios S3 bucket manually using `aws s3 sync` without `--delete` (see [AWS_DEPLOYMENT_GUIDE.md](./AWS_DEPLOYMENT_GUIDE.md)).
- **CloudFront invalidation quota**: Each `/*` invalidation counts as 1 path toward the 1,000 free invalidation paths per month.
- **Container naming**: Ensure the running backend container on EC2 is always named `mylex-api` so the SSM script can replace it cleanly without port `8000` conflicts.
