import { ReactNode } from "react";
import { Container } from "@mui/material";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      {children}
    </Container>
  );
}
