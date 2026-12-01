import { AuthScreen } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return <AuthScreen initialMode="login" initialLoginMethod="email" />;
}
