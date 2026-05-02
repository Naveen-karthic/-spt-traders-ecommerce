import React, { useState , useEffect} from 'react';
import LoginNewPage from './LoginNewPage';
import OTPVerificationPage from './OTPVerificationPage';

const LoginPageNew: React.FC = () => {
  const [showOTP, setShowOTP] = useState(false);
  const [email, setEmail] = useState('');

  const handleOTPSent = (email: string) => {
    setEmail(email);
    setShowOTP(true);
  };

  const handleBack = () => {
    setShowOTP(false);
    setEmail('');
  };
 useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);
  return (
    <>
      {!showOTP ? (
        <LoginNewPage onOTPSent={handleOTPSent} />
      ) : (
        <OTPVerificationPage email={email} onBack={handleBack} />
      )}
    </>
  );
};

export default LoginPageNew;
