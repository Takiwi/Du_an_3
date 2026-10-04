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
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthenticationControllerRegisterBody } from "@/api/generated/auth/authentication/authentication";
import { useState } from "react";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

type RegisterForm = {
  email: string;
  password: string;
};

export default function RegisterForm() {
  const { control, handleSubmit } = useForm<RegisterForm>({
    resolver: zodResolver(AuthenticationControllerRegisterBody),
  });

  const onSubmit = (data: RegisterForm) => {
    console.log(data);
  };

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
            defaultValue=""
            control={control}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                error={!!error}
                helperText={error?.message}
                label="Email"
                variant="standard"
                fullWidth
                required
                margin="normal"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              ></TextField>
            )}
          ></Controller>

          <Controller
            name="password"
            defaultValue=""
            control={control}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                error={!!error}
                helperText={error?.message}
                label="Password"
                variant="standard"
                type={showPassword ? "text" : "password"}
                required
                fullWidth
                margin="normal"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

          <Box sx={{ float: "right" }}>
            <Link href="/register" underline="hover" variant="body2">
              Don&apos;t have an account?
            </Link>
          </Box>

          <Button type="submit" variant="contained" fullWidth>
            SIGN IN
          </Button>
        </form>
      </Box>
    </Container>
  );
}
