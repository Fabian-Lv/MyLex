import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth';
import { useGoogleLogin } from '@react-oauth/google';

export function useLogin() {
  const { loginWithGoogle, loginWithEmail, registerUser, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    age: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (isRegistering) {
      if (!formData.name || !formData.email || !formData.password || !formData.age) {
        setError('Please fill all fields including your age');
        setLoading(false);
        return;
      }
      const parsedAge = parseInt(formData.age, 10);
      if (isNaN(parsedAge) || parsedAge < 16) {
        setError('You must be at least 16 years old to register');
        setLoading(false);
        return;
      }
      if (!acceptedLegal) {
        setError('Please accept the Privacy Policy and Terms of Service to continue');
        setLoading(false);
        return;
      }
      const result = await registerUser(formData.email, formData.name, formData.password, parsedAge);
      if (result.success) {
        setSuccessMsg(result.message);
        setIsRegistering(false);
        setFormData({ ...formData, password: '' });
      } else {
        setError(result.message);
      }
    } else {
      if (!formData.email || !formData.password) {
        setError('Please enter email and password');
        setLoading(false);
        return;
      }
      const result = await loginWithEmail(formData.email, formData.password);
      if (result.success) {
        navigate('/app/dashboard');
      } else {
        setError(result.message);
      }
    }
    setLoading(false);
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError('');
      
      const result = await loginWithGoogle(tokenResponse.access_token);
      if (result.success) {
        navigate('/app/dashboard');
      } else {
        setError(result.message);
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google Login Failed');
      setLoading(false);
    }
  });

  return {
    user,
    authLoading,
    navigate,
    isRegistering,
    setIsRegistering,
    loading,
    error,
    setError,
    successMsg,
    setSuccessMsg,
    formData,
    acceptedLegal,
    setAcceptedLegal,
    handleChange,
    handleEmailSubmit,
    handleGoogleLogin
  };
}
