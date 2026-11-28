import { AuthForm } from "./AuthForm.jsx";
import { AuthLayout } from "./AuthLayout.jsx";

export function LoginPage() {
  return (
    <AuthLayout title="Login" switchLabel="Create an account" switchTo="/register">
      <AuthForm mode="login" />
    </AuthLayout>
  );
}
