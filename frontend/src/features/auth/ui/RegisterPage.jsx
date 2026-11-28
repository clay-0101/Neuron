import { AuthForm } from "./AuthForm.jsx";
import { AuthLayout } from "./AuthLayout.jsx";

export function RegisterPage() {
  return (
    <AuthLayout title="Sign up" switchLabel="Already have an account?" switchTo="/login">
      <AuthForm mode="register" />
    </AuthLayout>
  );
}
