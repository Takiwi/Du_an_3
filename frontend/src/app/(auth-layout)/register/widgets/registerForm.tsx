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
import z from "zod";
import { AuthenticationControllerRegisterBody } from "@/api/generated/auth/zod/authentication/authentication";
import { useAuthenticationControllerRegister } from "@/api/generated/auth/authentication/authentication";

type RegisterFormValues = z.infer<typeof AuthenticationControllerRegisterBody>;

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit } = useForm<RegisterFormValues>({
    resolver: zodResolver(AuthenticationControllerRegisterBody),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate: register, isPending } = useAuthenticationControllerRegister({
    mutation: {
      onSuccess: (data) => {
        console.log("Register success:", data);
      },
      onError: (error) => {
        console.error("Register failed:", error);
      },
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    register({ data });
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
          SIGN UP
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
            <Link href="/login" underline="hover" variant="body2">
              Have an account?
            </Link>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={isPending}
          >
            {isPending ? "SIGNING UP..." : "SIGN UP"}
          </Button>
        </form>
      </Box>
    </Container>
  );
}
