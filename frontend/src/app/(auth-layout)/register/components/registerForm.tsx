"use client";
import {
  Box,
  Button,
  Container,
  Link,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import Visibility from "@mui/icons-material/Visibility";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthenticationControllerRegisterBody } from "@/api/generated/auth/authentication/authentication";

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
                margin="normal"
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
                type="password"
                fullWidth
                margin="normal"
              />
            )}
          />

          <Box sx={{ float: "right" }}>
            <Link href="#" underline="hover" variant="body2">
              Have an account?
            </Link>
          </Box>

          <Button type="submit" variant="contained" fullWidth>
            SIGN UP
          </Button>
        </form>
      </Box>
    </Container>
  );
}
