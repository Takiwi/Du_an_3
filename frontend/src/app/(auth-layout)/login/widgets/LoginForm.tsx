"use client";

import {
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { z } from "zod";
import { AuthenticationControllerLoginBody } from "@/api/generated/auth/zod/authentication/authentication";
import { useAuthenticationControllerLogin } from "@/api/generated/auth/authentication/authentication";

type LoginFormValues = z.infer<typeof AuthenticationControllerLoginBody>;

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(AuthenticationControllerLoginBody),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate: login, isPending } = useAuthenticationControllerLogin({
    mutation: {
      onSuccess: (data) => {
        console.log("Login success:", data);
        // Có thể redirect hoặc thông báo ở đây
      },
      onError: (error) => {
        console.error("Login failed:", error);
      },
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    login({ data });
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 4,
          p: 3,
          boxShadow: 3,
          borderRadius: 2,
          bgcolor: "background.paper",
        }}
      >
        <Typography variant="h5" component="h1" gutterBottom align="center">
          SIGN IN
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                error={!!error}
                helperText={error?.message}
                label="Email"
                variant="standard"
                fullWidth
                margin="normal"
              />
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                error={!!error}
                helperText={error?.message}
                label="Password"
                variant="standard"
                type={showPassword ? "text" : "password"}
                fullWidth
                margin="normal"
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            )}
          />

          <Box sx={{ float: "right", mb: 2 }}>
            <Link href="/register" underline="hover" variant="body2">
              Don&apos;t have an account?
            </Link>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isPending}
          >
            {isPending ? "SIGNING IN..." : "SIGN IN"}
          </Button>
        </form>
      </Box>
    </Container>
  );
}
