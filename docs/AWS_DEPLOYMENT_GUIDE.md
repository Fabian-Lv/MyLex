# Complete AWS Deployment Guide (MyLex) — Free Tier

This document compiles the architecture deployed on AWS (`eu-south-2`, Spain), the complete step-by-step process in dependency order, environment variable management, update procedures, solutions to all errors encountered during the process, and the roadmap for scaling the system.

---

## 1. Architecture on AWS

```mermaid
flowchart LR
    User["User (Browser)"] -->|HTTPS| CF_Front["CloudFront Frontend + Assets"]
    User -->|HTTPS / API| CF_Back["CloudFront Backend (CachingDisabled)"]

    CF_Front -->|"Default (*) + SPA 403/404 -> index.html"| S3_Front["S3 Bucket Frontend (Private + OAC)"]
    CF_Front -->|"exam_audio/* and theory_audio/*"| S3_Audio["S3 Bucket Audios (Private + OAC)"]

    CF_Back -->|"HTTP :8000 (AllViewer)"| EC2["EC2 t3.micro (Docker: FastAPI + Uvicorn)"]
    EC2 -->|"IAM Role (boto3)"| S3_Audio
    EC2 -->|"PostgreSQL :5432 (SSL)"| RDS["Amazon RDS PostgreSQL 15"]
    ECR["Amazon ECR (mylex-backend)"] -.->|"docker pull"| EC2
```

### Summary of services used
| Layer | AWS Service | Key Configuration | Cost in Free Tier / credits |
| :--- | :--- | :--- | :--- |
| **Frontend (SPA)** | **S3 + CloudFront** | Private bucket with OAC; *Custom Error Responses* `403`/`404` → `/index.html` (`200`). | $0 (Always Free on CloudFront up to 1 TB/month) |
| **Audios (Media)** | **S3 + CloudFront** | Separate private bucket with OAC; *Behaviors* `exam_audio/*` and `theory_audio/*`. | ~$0 (5 GB free on S3) |
| **Backend (API)** | **EC2 (`t3.micro`) + Docker** | Amazon Linux 2023, port `8000`, `entrypoint.sh` runs `alembic upgrade head`. | $0 (750 h/month free) |
| **Backend HTTPS** | **CloudFront (2nd distribution)** | Origin `Other` to the EC2 Public IPv4 DNS (`HTTP only`, port `8000`, `CachingDisabled`, `AllViewer`). | $0 |
| **Database** | **Amazon RDS (PostgreSQL 15)** | `db.t4g.micro` / `db.t3.micro`, 20 GB, access restricted by Security Group to the EC2. | $0 (750 h/month free) |
| **Docker Registry** | **Amazon ECR** | Private repository `mylex-backend` in `eu-south-2`. | $0–$0.05/month (500 MB free) |
| **Access and Permissions** | **AWS IAM + SSM Session Manager** | `MyLexEC2BackendRole` (no static `AWS_ACCESS_KEY_ID`). | $0 |

---

## 2. Deployment steps (in dependency order)

### Step 1: Create the S3 buckets (Frontend and Audios separately)
Using separate buckets prevents accidentally deleting audios when running `aws s3 sync --delete` on the frontend and separates IAM permissions.

1. **Audios Bucket** (e.g., `mylex-audio-prod` in `eu-south-2`):
   - **Block all public access:** enabled.
   - **CORS** (*Permissions → Cross-origin resource sharing*):
     ```json
     [
       {
         "AllowedHeaders": ["*"],
         "AllowedMethods": ["GET", "HEAD"],
         "AllowedOrigins": ["https://<your-cloudfront-frontend>.cloudfront.net"],
         "ExposeHeaders": ["Content-Length", "Content-Range"],
         "MaxAgeSeconds": 3600
       }
     ]
     ```
   - Upload audios from the repo root preserving prefixes:
     ```powershell
     aws login
     aws s3 sync backend/app/data/exam_audio s3://<your-audio-bucket>/exam_audio
     aws s3 sync backend/app/data/theory_audio s3://<your-audio-bucket>/theory_audio
     ```
2. **Frontend Bucket** (e.g., `mylex-frontend-prod` in `eu-south-2`):
   - **Block all public access:** enabled.
   - **Static website hosting:** disabled (CloudFront with OAC reads directly from the private bucket).

---

### Step 2: Create CloudFront for Frontend + Audios
1. **Create distribution** → **Distribution type:** `Single website or app`.
2. **Origin 1 (Frontend):** frontend S3 bucket + **OAC** (*Origin access control*). Paste the *Bucket Policy* generated in S3.
   - **Default root object:** `index.html`.
   - **Custom error responses:** `403` → `/index.html` (`200`) and `404` → `/index.html` (`200`).
3. **Origin 2 (Audios):** audios S3 bucket + **OAC**. Paste the *Bucket Policy* generated in the audios bucket.
4. **Behaviors for audios** (above `Default (*)`):
   - Path patterns: `exam_audio/*` and `theory_audio/*`.
   - **Origin:** audios bucket.
   - **Allowed HTTP methods:** `GET, HEAD, OPTIONS`.
   - **Cache policy:** `CachingOptimized`.
   - **Origin request policy:** `CORS-S3Origin`.
   - **Response headers policy:** `SimpleCORS`.

---

### Step 3: Create the Database (Amazon RDS PostgreSQL 15)
1. **RDS → Create database → Standard create → PostgreSQL (15.x)** → **Template: Free tier**.
2. **Credentials management:** **Self managed** (avoids the cost of Secrets Manager; avoids characters `@ : / # ? % &` in the password).
3. **Initial database name** (*Additional configuration*): `mylex`.
4. **Connectivity:** `Default VPC`, create a Security Group (e.g., `mylex-rds-sg`).
5. Note the **Endpoint** under *Connectivity & security* once it reaches **Available** status.

---

### Step 4: Create the IAM Role for EC2
1. **IAM → Roles → Create role → AWS service → EC2**.
2. Attach managed policies:
   - `AmazonEC2ContainerRegistryReadOnly` (allows `docker pull` from ECR).
   - `AmazonSSMManagedInstanceCore` (allows access via **Session Manager** without relying on IP or opening port 22).
3. Add an **Inline policy** for the audio and images buckets:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["s3:ListBucket"],
         "Resource": [
           "arn:aws:s3:::<your-audio-bucket>",
           "arn:aws:s3:::<your-images-bucket>"
         ]
       },
       {
         "Effect": "Allow",
         "Action": ["s3:GetObject", "s3:PutObject"],
         "Resource": [
           "arn:aws:s3:::<your-audio-bucket>/*",
           "arn:aws:s3:::<your-images-bucket>/*"
         ]
       }
     ]
   }
   ```
4. Name: `MyLexEC2BackendRole`.

---

### Step 5: Push the Backend image to Amazon ECR (`eu-south-2`)
From `backend/` in PowerShell (using a temporary folder via `--config` to avoid the `wincred` error on Windows):

```powershell
cd <path-to-repo>\backend

aws login

New-Item -ItemType Directory -Path "$env:TEMP\docker-ecr" -Force | Out-Null
$pw = aws ecr get-login-password --region eu-south-2
if (-not $pw) { throw "Empty token: run aws login" }
$b64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("AWS:$pw"))
@{ auths = @{ "<account-id>.dkr.ecr.eu-south-2.amazonaws.com" = @{ auth = $b64 } } } | ConvertTo-Json -Depth 3 | Set-Content -Path "$env:TEMP\docker-ecr\config.json" -Encoding Ascii

docker build -t mylex-backend .
docker tag mylex-backend:latest <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest
docker --config "$env:TEMP\docker-ecr" push <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest

Remove-Item -Recurse -Force "$env:TEMP\docker-ecr"
```

---

### Step 6: Launch EC2 (`t3.micro`) and connect to RDS
1. **EC2 → Launch instance:**
   - **AMI:** `Amazon Linux 2023` · **Instance type:** `t3.micro` · **Storage:** `20 GiB gp3`.
   - **IAM instance profile:** `MyLexEC2BackendRole`.
   - **Security Group:** port `8000` (`Custom TCP`) open to `0.0.0.0/0` (for CloudFront); optionally port `22` to `My IP`.
   - *(Recommended)* Associate an **Elastic IP** so the public DNS doesn't change on restart.
2. **In the RDS Security Group (`mylex-rds-sg`):**
   - Inbound rule **PostgreSQL (`5432`)** with **Source** = your **EC2 Security Group (`sg-...`)**.
3. **Install Docker and start the container on the EC2** (via *Connect → Session Manager*):
   ```bash
   sudo dnf update -y
   sudo dnf install -y docker
   sudo systemctl enable --now docker
   ```
   Create `/home/ec2-user/.env.prod` (see section 3) and run:
   ```bash
   aws ecr get-login-password --region eu-south-2 | sudo docker login --username AWS --password-stdin <account-id>.dkr.ecr.eu-south-2.amazonaws.com
   sudo docker pull <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest

   sudo docker run -d \
     --name mylex-api \
     --restart always \
     -p 8000:8000 \
     --env-file /home/ec2-user/.env.prod \
     <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest

   curl http://localhost:8000/health
   ```

---

### Step 7: CloudFront HTTPS for the Backend
Session cookies (`secure=True, samesite="None"`) require HTTPS on the backend:
1. **CloudFront → Create distribution** (`Single website or app`).
2. **Origin type:** `Other`.
3. **Origin domain:** **Public IPv4 DNS** of the EC2 (`ec2-xx-xx-xx-xx.eu-south-2.compute.amazonaws.com`).
4. **Protocol:** `HTTP only` · **HTTP port:** `8000`.
5. **Behavior:**
   - **Viewer protocol policy:** `Redirect HTTP to HTTPS`.
   - **Allowed HTTP methods:** `GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE`.
   - **Cache policy:** `CachingDisabled`.
   - **Origin request policy:** `AllViewer`.

---

### Step 8: Build and upload the Frontend
1. Fill in `frontend/.env` with the HTTPS URL of the Backend CloudFront and the Frontend CloudFront.
2. In `frontend/`:
   ```powershell
   npm install
   npm run build
   aws s3 sync dist/ s3://<your-frontend-bucket> --delete
   ```
3. Create a `/*` invalidation on the Frontend CloudFront.
4. Add `https://<your-cloudfront-frontend>.cloudfront.net` in **Google Cloud Console → OAuth → Authorized JavaScript origins** (and update the Stripe webhook if applicable).

---

## 3. Environment Variables (`.env`)

### Backend (`/home/ec2-user/.env.prod` on EC2)
```env
ENVIRONMENT=production
DATABASE_URL=postgresql://mylex_pg:<password>@<rds-endpoint>:5432/mylex?sslmode=require
SECRET_KEY=<secure-secret-key>

FRONTEND_BASE_URL=https://<cloudfront-frontend>.cloudfront.net
CORS_ORIGIN=https://<cloudfront-frontend>.cloudfront.net
BACKEND_BASE_URL=https://<cloudfront-backend>.cloudfront.net

# S3 and CDN (NO AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY: uses the IAM Role)
AWS_S3_BUCKET=<short-name-of-the-audio-bucket>
IMAGES_S3_BUCKET=<short-name-of-the-images-bucket>
AWS_REGION=eu-south-2
ASSETS_CDN_URL=https://<cloudfront-frontend>.cloudfront.net

# External services
GOOGLE_CLIENT_ID=<your-client-id>
OPENAI_API_KEY=<your-api-key>
PIXABAY_API_KEY=<your-api-key>
# STRIPE_*, RESEND_API_KEY, REDIS_URL (optional), etc.
```
> **Important note:** In `backend/app/core/config.py`, the variable is called `CORS_ORIGIN` (singular), and `AWS_S3_BUCKET` must contain **only the bucket name**, never an ARN or a CloudFront URL.

### Frontend (`frontend/.env`)
```env
VITE_API_URL=https://<cloudfront-backend>.cloudfront.net
VITE_ASSETS_CDN_URL=https://<cloudfront-frontend>.cloudfront.net
VITE_GOOGLE_CLIENT_ID=<your-client-id>
```

---

## 4. How to update each component

### A. Change only a Backend environment variable
*Does not require rebuilding or pushing the image to ECR:*
```bash
sudo nano /home/ec2-user/.env.prod
sudo docker rm -f mylex-api
sudo docker run -d --name mylex-api --restart always -p 8000:8000 --env-file /home/ec2-user/.env.prod <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest
```
*(Note: `docker restart` does NOT reload `--env-file`; you must always recreate the container with `docker rm -f` + `docker run`).*

### B. Update Backend code
1. **On your PC (PowerShell, from `backend/`):** run the block from Step 5 (`aws login`, `docker build`, `docker tag`, `docker --config ... push`).
2. **On your EC2 (Session Manager):**
   ```bash
   aws ecr get-login-password --region eu-south-2 | sudo docker login --username AWS --password-stdin <account-id>.dkr.ecr.eu-south-2.amazonaws.com
   sudo docker pull <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest
   sudo docker rm -f mylex-api
   sudo docker run -d --name mylex-api --restart always -p 8000:8000 --env-file /home/ec2-user/.env.prod <account-id>.dkr.ecr.eu-south-2.amazonaws.com/mylex-backend:latest
   sudo docker image prune -f
   sudo docker logs -f mylex-api
   ```

### C. Update Frontend (code or `VITE_*` variables)
```powershell
cd <path-to-repo>\frontend
npm run build
aws s3 sync dist/ s3://<your-frontend-bucket> --delete
```
Then create a `/*` invalidation on the **Frontend CloudFront**.

---

## 5. Log of errors encountered and solutions

| Error encountered | Root cause | Solution applied |
| :--- | :--- | :--- |
| `Error saving credentials: ... The stub received bad data.` on `docker login` (Windows) | The ECR token exceeds the size limit (~2.5 KB) of the *Credential Manager* (`wincred`/`desktop`) on Windows. | Write the Base64 token directly to `$env:TEMP\docker-ecr\config.json` (`-Encoding Ascii`) and use `docker --config "$env:TEMP\docker-ecr" push`. |
| `authorization failed: no basic auth credentials` on `docker push` | The temporary `aws login` session had expired and `aws ecr get-login-password` returned empty. | Renew the session with `aws login` and verify that `$pw` is not empty before generating `config.json`. |
| **App Runner** blocked (*Free account plan* / not available in `eu-south-2`) | App Runner does not exist in Spain (`eu-south-2`) and requires a *Paid plan* on new accounts. | Replace App Runner with **EC2 `t3.micro` (Free Tier)** in `eu-south-2` + **CloudFront HTTPS** in front. |
| `OperationalError: ... port 5432 failed: Connection timed out` | The RDS Security Group blocked incoming traffic from the EC2 instance. | Add an Inbound rule on the RDS Security Group (port `5432`) with Source = EC2 Security Group. |
| `FATAL: database "mylexpostgre" does not exist` | `DATABASE_URL` used the instance identifier (`mylexpostgre`) instead of the internal database name (`mylex`), and `docker restart` did not reload `.env.prod`. | Create the `mylex` database, update `DATABASE_URL` to `/mylex?sslmode=require`, and recreate the container (`docker rm -f` + `docker run`). |
| `Failed to sign in with Google.` + COOP warning + CORS | `VITE_API_URL` pointed to the frontend CloudFront or was empty (CloudFront returned `index.html` with `200`, `data.status` was `undefined`). | Point `VITE_API_URL` to the backend CloudFront and rebuild/upload `dist/`. |
| `504 Gateway Timeout` on the backend CloudFront (shown as a CORS error in the browser) | CloudFront could not reach port `8000` on the EC2 (Security Group or `HTTP only` / port `8000` / Origin DNS configuration). | Verify the Inbound rule `8000` (`0.0.0.0/0`) on the EC2 SG and Origin `HTTP only` port `8000` in CloudFront. |
| `"vite" is not recognized as a command...` | Node dependencies had not been installed on the Windows host (`node_modules` missing). | Run `npm install` inside `frontend/` before `npm run build`. |
| No SSH / EC2 Instance Connect access after changing IP | The residential public IP changed and the port `22` rule was still pointing to the old IP. | Update port `22` to `My IP` and enable **SSM Session Manager** (`AmazonSSMManagedInstanceCore` in the role) for permanent access without port 22. |
| `sudo docker pull` fails with `no basic auth credentials` after `docker login` | `docker login` without `sudo` saved the token in `/home/ssm-user/.docker/`, while `sudo docker pull` looked in `/root/.docker/`. | Run `sudo` on both `docker login` and `docker pull`, and use the absolute path `/home/ec2-user/.env.prod`. |

---

## 6. How to scale this architecture when traffic grows

### Phase 1: Moderate growth (optimization without changing the architecture)
1. **Enable real Redis:** connect `REDIS_URL` to **Upstash** (free tier) or **Amazon ElastiCache** (`cache.t4g.micro`) for token blacklist and distributed cache.
2. **Scale up vertically:** move EC2 from `t3.micro` to `t3.small` (2 GB RAM) and RDS from `db.t4g.micro` to `db.t4g.small` based on **CloudWatch** metrics.
3. **Custom domain + SSL:** configure **Route 53 + ACM** (`app.yourdomain.com` for frontend and `api.yourdomain.com` for backend).
4. **Automatic CI/CD:** configured via [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) using **OIDC** + **SSM** to build/upload the frontend to S3 + invalidate CloudFront and deploy the backend automatically on merge to `main`. See [GITHUB_ACTIONS_CD_GUIDE.md](./GITHUB_ACTIONS_CD_GUIDE.md).
5. **Budget and alerts:** maintain an **AWS Budget** with an early warning to control spending outside the Free Tier.

### Phase 2: Managed production and horizontal scaling (zero server maintenance)
1. **Migrate EC2 to AWS App Runner or ECS Fargate + ALB:**
   - Enables automatic **Auto Scaling** (spinning up multiple backend replicas based on CPU/requests) and *zero-downtime* deployments.
   - When moving to App Runner/ECS, remember to use `tasks.apprunner.amazonaws.com` (or `ecs-tasks.amazonaws.com`) in the IAM Role *Trust Policy* and store secrets in **SSM Parameter Store**.
2. **High-availability database:** enable **Multi-AZ** on RDS and **Read Replicas** if read queries increase.

### Phase 3: Advanced security and scale
- **Private audios / anti-hotlinking:** migrate to **CloudFront Signed URLs** generated by `StorageService` so only authenticated users can download/play `.mp3` files.
- **Perimeter protection:** enable **AWS WAF** on CloudFront against DDoS/bot attacks.