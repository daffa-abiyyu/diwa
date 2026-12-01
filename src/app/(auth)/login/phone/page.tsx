import { AuthScreen } from "@/features/auth/components/login-form";

export default function PhoneLoginPage() {
  return <AuthScreen initialMode="login" initialLoginMethod="phone" />;
}
