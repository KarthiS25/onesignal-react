import { useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock } from "lucide-react";
import Input from "~/components/common/Input";
import useAuthStore from "~/store/useAuthStore";
import { Button } from "~/components/common/Button";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "~/components/common/Form";
import login from "~/api/auth/login";
import { UserRoles } from "~/types/user.types";
import OneSignal from "react-onesignal";
import { APP_BASE_URL } from "~/config";

const LoginSchema = z.object({
  email: z
    .string()
    .min(1, "This is a required field")
    .email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginFormInputs = z.infer<typeof LoginSchema>;

export default function Login() {
  const { user, setUser, setLoggedIn, setLoggedInAs, loggedIn } =
    useAuthStore();
  const navigate = useNavigate();
  const formMethods = useForm<LoginFormInputs>({
    resolver: zodResolver(LoginSchema),
    mode: "onSubmit",
  });

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (res) => {
      if (res?.data && res?.token) {
        const roles = res.data.roles;
        const firstRole: UserRoles | null =
          roles && roles[0] ? (roles[0] as UserRoles) : null;
        setLoggedIn(true);
        setLoggedInAs(firstRole);
        setUser({ ...res.data, bearerToken: res.token });
        toast.success("Logged in successfully...!");
        navigate("/dashboard");
      }
    },
  });

  const onSubmit: SubmitHandler<LoginFormInputs> = (data) => {
    loginMutation.mutate(data);
  };

  useEffect(() => {
    if (loggedIn && user?.name) {
      navigate("/dashboard");
    } else {
      setLoggedIn(false);
      setLoggedInAs(null);
      setUser(null);
    }
  }, [user, navigate, setLoggedIn, setLoggedInAs, setUser, loggedIn]);
  
  const NotificationHandler = () => {
    useEffect(() => {
      const initOneSignal = async () => {
        if (typeof window !== "undefined") {
          await OneSignal.init({
            appId: import.meta.env.VITE_ONE_SIGNAL_APP_ID!,
            allowLocalhostAsSecureOrigin: true,
            promptOptions:{
              slidedown: {
                prompts: [
                  {
                    text: {
                      actionMessage: "We'd like to show you notifications for the latest updates",
                      acceptButton: "Allow",
                      cancelButton: "No thanks"
                    }
                  }
                ]
              }
            },
          })
          await OneSignal.login(`${user?.id}`);
        }
      };
      initOneSignal();
    }, []);

    return null;
  }

  return (
    <div className="min-h-screen ik-gradient grid place-content-center">
      <div className="absolute top-4 left-4 text-xl font-bold">
        <img src="/logo/SVG/loginlogo.svg" alt="Inner Kraft" />
      </div>
      <div className="card lg:min-w-96 md:min-w-96 sm:min-w-96 xs:min-w-96">
        {loggedIn && user && <NotificationHandler />}
        <Form {...formMethods}>
          <form onSubmit={formMethods.handleSubmit(onSubmit)}>
            <div className="flex justify-center font-bold text-3xl mt-3">
              Log In
            </div>
            <div className="flex justify-center mt-1 text-sm text-neutral-500 mb-4">
              Please enter your details
            </div>
            <FormField
              name="email"
              control={formMethods.control}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <>
                      <span className="text-md mb-2">Email</span>
                      <Input
                        {...field}
                        placeholder="Enter your email ID"
                        type="email"
                        icon={<Mail className="h-4 w-4" />}
                      />
                    </>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              name="password"
              control={formMethods.control}
              render={({ field }) => (
                <div className="mt-4 mb-2">
                  <FormItem>
                    <FormControl>
                      <>
                        <span className="text-md mb-2">Password</span>
                        <Input
                          {...field}
                          placeholder="Enter your password"
                          type="password"
                          icon={<Lock className="h-4 w-4" />}
                        />
                      </>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                </div>
              )}
            />
            <div className="flex justify-end text-sm mb-4">
              <p
                onClick={() => navigate("/forgot-password")}
                className="text-neutral-500 cursor-pointer"
              >
                Forgot password?
              </p>
            </div>
            <div className="flex justify-center mb-4">
              <Button
                type="submit"
                className="w-full font-bold text-lg "
                disabled={loginMutation.isPending}
                submitting={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Logging in..." : "Login"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
      <footer className='absolute bottom-0 bg-gray-200 min-w-[100vw] py-3 px-8 flex justify-end items-center gap-4'>
        <a href={`${APP_BASE_URL}termsandconditions`} target="_blank" rel="noopener noreferrer" className='underline'>Terms and conditions</a>
        <a href={`${APP_BASE_URL}privacypolicy`} target="_blank" rel="noopener noreferrer" className='underline'>Privacy policy</a>
      </footer>
    </div>
  );
}
