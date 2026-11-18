import Image from "next/image";
import logo from "../../public/Marin_Kitagawa.jpg";
import { AppBar, Avatar, Box, Link, Stack, Toolbar } from "@mui/material";
import Search from "./Search";

export default function Header() {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Image src={logo} alt="logo" />

          <Stack direction="row" spacing={2}>
            <Link href="#" underline="none">
              Home
            </Link>
            <Link href="#" underline="none">
              Dạng anime
            </Link>
            <Link href="#" underline="none">
              Top anime
            </Link>
            <Link href="#" underline="none">
              Thể loại
            </Link>
            <Link href="#" underline="none">
              Season
            </Link>
          </Stack>
          <Search></Search>
          <Avatar></Avatar>
        </Toolbar>
      </AppBar>
    </Box>
  );
}
