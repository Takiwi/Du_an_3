"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Box,
  Container,
  Stack,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Badge as MuiBadge,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  Popover,
  Tooltip,
  Paper,
  ClickAwayListener,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import PersonIcon from "@mui/icons-material/Person";
import HistoryIcon from "@mui/icons-material/History";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

import { Button, Logo, useNotify } from "@/components/ui";
import { useAuth } from "@/libs/context/auth.context";
import { useAnimeSearchControllerSearch } from "@/generated/search/search/search";
import { useCategoryControllerGetCategories } from "@/generated/anime/category/category";
import { useBookmarkControllerGetBookmarks } from "@/generated/user/bookmark/bookmark";
import { mapAnimeDtoToDetail } from "@/libs/utils/anime-mapper.util";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Dạng anime", href: "/types" },
  { label: "Top anime", href: "/top" },
  { label: "Thể loại", href: "/genres" },
  { label: "Season", href: "/seasons" },
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const notify = useNotify();
  const pathname = usePathname();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const [anchorElNotif, setAnchorElNotif] = useState<null | HTMLElement>(null);
  const [anchorElCategories, setAnchorElCategories] = useState<null | HTMLElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchRes } = useAnimeSearchControllerSearch(
    { title: debouncedSearch, limit: 4, page: 1 },
    { query: { enabled: debouncedSearch.length > 0 } }
  );

  const { data: categoriesRes } = useCategoryControllerGetCategories();

  const { data: bookmarksRes } = useBookmarkControllerGetBookmarks(
    { page: 1, limit: 1 },
    { query: { enabled: isAuthenticated } }
  );

  const categories = categoriesRes?.data ?? [];
  const bookmarkCount = bookmarksRes?.data?.pagination?.total ?? bookmarksRes?.data?.items?.length ?? 0;

  const searchSuggestions = useMemo(() => {
    return (searchRes?.data?.items ?? []).slice(0, 4).map(mapAnimeDtoToDetail);
  }, [searchRes]);

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchDropdownOpen(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleOpenNotifMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNotif(event.currentTarget);
  };
  const handleCloseNotifMenu = () => {
    setAnchorElNotif(null);
  };

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  const unreadCount = 0;

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 1100,
        backgroundColor: "rgba(0, 0, 0, 0.90)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid #2A2A2A",
        py: 1.25,
        px: { xs: 2, md: 4 },
      }}
    >
      <Container maxWidth="xl" sx={{ px: { xs: 0, sm: 2 } }}>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Logo & Navigation */}
          <Stack direction="row" spacing={3.5} sx={{ alignItems: "center" }}>
            <Logo size="large" />

            <Stack
              direction="row"
              spacing={2.5}
              sx={{
                alignItems: "center",
                display: { xs: "none", md: "flex" },
              }}
            >
              {navItems.map((nav) => {
                const active = isNavActive(nav.href);
                if (nav.href === "/genres" && categories.length > 0) {
                  return (
                    <Stack key={nav.label} direction="row" spacing={0.25} sx={{ alignItems: "center" }}>
                      <Typography
                        component={Link}
                        href={nav.href}
                        sx={{
                          fontSize: "0.9375rem",
                          fontWeight: active ? 700 : 500,
                          color: active ? "#E5232F" : "#B3B3B3",
                          textDecoration: "none",
                          position: "relative",
                          transition: "color 150ms ease",
                          "&::after": active
                            ? {
                                content: '""',
                                position: "absolute",
                                bottom: -6,
                                left: 0,
                                right: 0,
                                height: 2,
                                backgroundColor: "#E5232F",
                                borderRadius: "2px",
                              }
                            : undefined,
                          "&:hover": {
                            color: "#FFFFFF",
                          },
                        }}
                      >
                        {nav.label}
                      </Typography>
                      <IconButton
                        size="small"
                        aria-label="Mở menu thể loại"
                        onClick={(e) => setAnchorElCategories(e.currentTarget)}
                        sx={{ color: active ? "#E5232F" : "#8C8C8C", p: 0.25, "&:hover": { color: "#FFFFFF" } }}
                      >
                        <KeyboardArrowDownIcon sx={{ fontSize: "1.1rem" }} />
                      </IconButton>
                    </Stack>
                  );
                }
                return (
                  <Typography
                    key={nav.label}
                    component={Link}
                    href={nav.href}
                    sx={{
                      fontSize: "0.9375rem",
                      fontWeight: active ? 700 : 500,
                      color: active ? "#E5232F" : "#B3B3B3",
                      textDecoration: "none",
                      position: "relative",
                      transition: "color 150ms ease",
                      "&::after": active
                        ? {
                            content: '""',
                            position: "absolute",
                            bottom: -6,
                            left: 0,
                            right: 0,
                            height: 2,
                            backgroundColor: "#E5232F",
                            borderRadius: "2px",
                          }
                        : undefined,
                      "&:hover": {
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    {nav.label}
                  </Typography>
                );
              })}
            </Stack>
          </Stack>

          {/* Search Bar & Actions (Guest vs Logged In) */}
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
            {/* Search Input with Auto-Suggest Dropdown */}
            <ClickAwayListener onClickAway={() => setIsSearchDropdownOpen(false)}>
              <Box sx={{ position: "relative" }}>
                <TextField
                  placeholder="Tìm kiếm anime..."
                  size="small"
                  variant="outlined"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchDropdownOpen(true);
                  }}
                  onFocus={() => {
                    if (searchQuery.trim()) setIsSearchDropdownOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setIsSearchDropdownOpen(false);
                      handleSearchSubmit();
                    }
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <IconButton
                            size="small"
                            onClick={() => handleSearchSubmit()}
                            sx={{ p: 0.25, color: "#B3B3B3", "&:hover": { color: "#FFFFFF" } }}
                          >
                            <SearchIcon sx={{ fontSize: "1.2rem" }} />
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={{
                    width: { xs: 130, sm: 200, md: 260, lg: 300 },
                    "& .MuiOutlinedInput-root": {
                      fontSize: "0.875rem",
                      height: 38,
                      borderRadius: "6px",
                      backgroundColor: "#141414",
                      border: "1px solid #2A2A2A",
                    },
                  }}
                />

                {isSearchDropdownOpen && searchQuery.trim() && (
                  <Paper
                    sx={{
                      position: "absolute",
                      top: 44,
                      left: 0,
                      width: { xs: 260, sm: 300, md: 340 },
                      zIndex: 1300,
                      backgroundColor: "#141414",
                      border: "1px solid #2A2A2A",
                      borderRadius: "8px",
                      boxShadow: "0 12px 32px rgba(0, 0, 0, 0.85)",
                      overflow: "hidden",
                    }}
                  >
                    {searchSuggestions.length > 0 ? (
                      <Box>
                        {searchSuggestions.map((anime) => (
                          <Box
                            key={anime.id}
                            component={Link}
                            href={`/anime/${anime.id}`}
                            onClick={() => {
                              setIsSearchDropdownOpen(false);
                              setSearchQuery("");
                            }}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.5,
                              p: 1.25,
                              textDecoration: "none",
                              borderBottom: "1px solid #1F1F1F",
                              transition: "background-color 150ms ease",
                              "&:hover": { backgroundColor: "#1F1F1F" },
                            }}
                          >
                            <Box
                              sx={{
                                position: "relative",
                                width: 32,
                                height: 44,
                                borderRadius: "4px",
                                overflow: "hidden",
                                flexShrink: 0,
                                backgroundColor: "#0A0A0A",
                              }}
                            >
                              <Image
                                src={anime.posterUrl}
                                alt={anime.title}
                                fill
                                style={{ objectFit: "cover" }}
                              />
                            </Box>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                noWrap
                                sx={{
                                  fontWeight: 700,
                                  fontSize: "0.8125rem",
                                  color: "#FFFFFF",
                                }}
                              >
                                {anime.title}
                              </Typography>
                              <Typography
                                noWrap
                                sx={{ fontSize: "0.6875rem", color: "#8C8C8C" }}
                              >
                                ★ {anime.rating.toFixed(1)} • {anime.type}
                              </Typography>
                            </Box>
                          </Box>
                        ))}
                        <Box
                          onClick={() => {
                            setIsSearchDropdownOpen(false);
                            handleSearchSubmit();
                          }}
                          sx={{
                            p: 1,
                            textAlign: "center",
                            cursor: "pointer",
                            backgroundColor: "rgba(229, 35, 47, 0.08)",
                            transition: "background-color 150ms ease",
                            "&:hover": { backgroundColor: "rgba(229, 35, 47, 0.16)" },
                          }}
                        >
                          <Typography
                            sx={{
                              color: "#E5232F",
                              fontWeight: 700,
                              fontSize: "0.75rem",
                            }}
                          >
                            Xem tất cả kết quả cho &quot;{searchQuery}&quot; →
                          </Typography>
                        </Box>
                      </Box>
                    ) : (
                      <Box sx={{ p: 1.5, textAlign: "center" }}>
                        <Typography sx={{ color: "#8C8C8C", fontSize: "0.75rem" }}>
                          Nhấn Enter để tìm kiếm &quot;{searchQuery}&quot;
                        </Typography>
                      </Box>
                    )}
                  </Paper>
                )}
              </Box>
            </ClickAwayListener>

            {/* TRẠNG THÁI 1: CHƯA ĐĂNG NHẬP (GUEST) */}
            {!isAuthenticated ? (
              <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 1 }}>
                <Link href="/login" style={{ textDecoration: "none" }}>
                  <Button
                    variant="outline"
                    size="small"
                    sx={{ height: 38, px: 2, fontSize: "0.875rem", whiteSpace: "nowrap" }}
                  >
                    Đăng nhập
                  </Button>
                </Link>

                <Link href="/register" style={{ textDecoration: "none" }}>
                  <Button
                    variant="primary"
                    size="small"
                    sx={{
                      height: 38,
                      px: 2,
                      fontSize: "0.875rem",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    Đăng ký
                  </Button>
                </Link>
              </Box>
            ) : (
              /* TRẠNG THÁI 2: ĐÃ ĐĂNG NHẬP (AUTHENTICATED) */
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                {/* Nút Danh sách yêu thích */}
                <Tooltip title={`Danh sách anime đã lưu (${bookmarkCount})`}>
                  <IconButton
                    component={Link}
                    href="/profile?tab=bookmarks"
                    aria-label="Anime đã lưu"
                    sx={{
                      color: "#B3B3B3",
                      backgroundColor: "#141414",
                      border: "1px solid #2A2A2A",
                      width: 38,
                      height: 38,
                      "&:hover": { color: "#FFFFFF", backgroundColor: "#1F1F1F" },
                    }}
                  >
                    <MuiBadge badgeContent={bookmarkCount} color="error" max={99}>
                      <BookmarkBorderIcon sx={{ fontSize: "1.25rem" }} />
                    </MuiBadge>
                  </IconButton>
                </Tooltip>

                {/* Nút Thông báo với Popover */}
                <Tooltip title="Thông báo mới">
                  <IconButton
                    aria-label="Thông báo"
                    onClick={handleOpenNotifMenu}
                    sx={{
                      color: "#B3B3B3",
                      backgroundColor: "#141414",
                      border: "1px solid #2A2A2A",
                      width: 38,
                      height: 38,
                      "&:hover": { color: "#FFFFFF", backgroundColor: "#1F1F1F" },
                    }}
                  >
                    <MuiBadge badgeContent={unreadCount} color="error">
                      <NotificationsNoneIcon sx={{ fontSize: "1.25rem" }} />
                    </MuiBadge>
                  </IconButton>
                </Tooltip>

                {/* Avatar Người Dùng kèm Dropdown Menu */}
                <IconButton
                  onClick={handleOpenUserMenu}
                  sx={{ p: 0, ml: 0.5 }}
                  aria-label="Tài khoản cá nhân"
                >
                  <MuiBadge
                    overlap="circular"
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    variant="dot"
                    sx={{
                      "& .MuiBadge-badge": {
                        backgroundColor: "#2ECC71",
                        boxShadow: "0 0 0 2px #000000",
                      },
                    }}
                  >
                    <Avatar
                      alt={user?.username || "User"}
                      src={user?.avatarUrl}
                      sx={{
                        width: 38,
                        height: 38,
                        border: "1px solid #E5232F",
                        bgcolor: "#1F1F1F",
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                      }}
                    >
                      {user?.username?.charAt(0) || "U"}
                    </Avatar>
                  </MuiBadge>
                </IconButton>
              </Stack>
            )}

            {/* Mobile Hamburger Button */}
            <IconButton
              onClick={handleDrawerToggle}
              aria-label="Mở menu"
              sx={{
                display: { xs: "flex", md: "none" },
                color: "#FFFFFF",
                p: 1,
              }}
            >
              <MenuIcon />
            </IconButton>
          </Stack>
        </Stack>
      </Container>

      {/* Popover Thông báo */}
      <Popover
        open={Boolean(anchorElNotif)}
        anchorEl={anchorElNotif}
        onClose={handleCloseNotifMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              width: 340,
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "8px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.7)",
              p: 2,
              mt: 1,
            },
          },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Typography sx={{ fontWeight: 700, fontSize: "0.9375rem", color: "#FFFFFF" }}>
            Thông báo
          </Typography>
          <Typography
            component="button"
            onClick={() => notify.success("Đã đánh dấu tất cả là đã đọc")}
            sx={{
              background: "none",
              border: "none",
              color: "#E5232F",
              fontSize: "0.75rem",
              cursor: "pointer",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Đánh dấu đã đọc
          </Typography>
        </Box>

        <Stack spacing={1.25}>
          <Typography sx={{ fontSize: "0.8125rem", color: "#8C8C8C", textAlign: "center", py: 2 }}>
            Chưa có thông báo mới.
          </Typography>
        </Stack>
      </Popover>

      {/* Popover Menu Thể Loại */}
      <Popover
        open={Boolean(anchorElCategories)}
        anchorEl={anchorElCategories}
        onClose={() => setAnchorElCategories(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: {
            sx: {
              width: 380,
              maxWidth: "92vw",
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "8px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.7)",
              p: 2,
              mt: 1,
            },
          },
        }}
      >
        <Typography sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#FFFFFF", mb: 1.5 }}>
          Danh mục Thể loại ({categories.length})
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 0.75 }}>
          {categories.map((cat) => (
            <Box
              key={cat.id}
              component={Link}
              href={`/genres?category=${encodeURIComponent(cat.title)}`}
              onClick={() => setAnchorElCategories(null)}
              sx={{
                px: 1.25,
                py: 0.75,
                borderRadius: "6px",
                color: "#CCCCCC",
                fontSize: "0.8125rem",
                textDecoration: "none",
                "&:hover": { backgroundColor: "#1F1F1F", color: "#E5232F" },
              }}
            >
              {cat.title}
            </Box>
          ))}
        </Box>
      </Popover>

      {/* Dropdown Menu Tài khoản Người dùng */}
      <Menu
        anchorEl={anchorElUser}
        open={Boolean(anchorElUser)}
        onClose={handleCloseUserMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              width: 240,
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "8px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.7)",
              mt: 1,
              py: 1,
            },
          },
        }}
      >
        {/* Header thông tin người dùng */}
        <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid #2A2A2A" }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 0.75 }}>
            <Avatar
              src={user?.avatarUrl}
              sx={{ width: 36, height: 36, border: "1px solid #E5232F" }}
            >
              {user?.username?.charAt(0) || "U"}
            </Avatar>
            <Box sx={{ overflow: "hidden" }}>
              <Typography noWrap sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#FFFFFF" }}>
                {user?.username || "Luffy2026"}
              </Typography>
              <Typography noWrap sx={{ fontSize: "0.75rem", color: "#6B6B6B" }}>
                {user?.email || "luffy@animewaifu.vn"}
              </Typography>
            </Box>
          </Stack>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.5,
              px: 1,
              py: 0.25,
              borderRadius: "4px",
              backgroundColor: "rgba(229, 35, 47, 0.15)",
              border: "1px solid rgba(229, 35, 47, 0.3)",
              color: "#E5232F",
              fontSize: "0.6875rem",
              fontWeight: 600,
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 12 }} /> Thành viên VIP
          </Box>
        </Box>

        <MenuItem
          component={Link}
          href="/profile"
          onClick={handleCloseUserMenu}
          sx={{ py: 1, color: "#CCCCCC", "&:hover": { backgroundColor: "#1F1F1F", color: "#FFFFFF" } }}
        >
          <ListItemIcon sx={{ color: "#B3B3B3", minWidth: 32 }}>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          <Typography sx={{ fontSize: "0.875rem" }}>Hồ sơ của tôi</Typography>
        </MenuItem>

        <MenuItem
          component={Link}
          href="/profile?tab=bookmarks"
          onClick={handleCloseUserMenu}
          sx={{ py: 1, color: "#CCCCCC", "&:hover": { backgroundColor: "#1F1F1F", color: "#FFFFFF" } }}
        >
          <ListItemIcon sx={{ color: "#B3B3B3", minWidth: 32 }}>
            <BookmarkBorderIcon fontSize="small" />
          </ListItemIcon>
          <Typography sx={{ fontSize: "0.875rem" }}>Anime đang theo dõi</Typography>
        </MenuItem>

        <MenuItem
          component={Link}
          href="/profile?tab=history"
          onClick={handleCloseUserMenu}
          sx={{ py: 1, color: "#CCCCCC", "&:hover": { backgroundColor: "#1F1F1F", color: "#FFFFFF" } }}
        >
          <ListItemIcon sx={{ color: "#B3B3B3", minWidth: 32 }}>
            <HistoryIcon fontSize="small" />
          </ListItemIcon>
          <Typography sx={{ fontSize: "0.875rem" }}>Lịch sử xem phim</Typography>
        </MenuItem>

        <MenuItem
          component={Link}
          href="/profile?tab=settings"
          onClick={handleCloseUserMenu}
          sx={{ py: 1, color: "#CCCCCC", "&:hover": { backgroundColor: "#1F1F1F", color: "#FFFFFF" } }}
        >
          <ListItemIcon sx={{ color: "#B3B3B3", minWidth: 32 }}>
            <SettingsOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <Typography sx={{ fontSize: "0.875rem" }}>Cài đặt tài khoản</Typography>
        </MenuItem>

        <MenuItem
          component={Link}
          href="/admin"
          onClick={handleCloseUserMenu}
          sx={{ py: 1, color: "#F5A623", "&:hover": { backgroundColor: "#1F1F1F", color: "#FFD700" } }}
        >
          <ListItemIcon sx={{ color: "#F5A623", minWidth: 32 }}>
            <AdminPanelSettingsIcon fontSize="small" />
          </ListItemIcon>
          <Typography sx={{ fontSize: "0.875rem", fontWeight: 700 }}>Quản trị hệ thống (Admin)</Typography>
        </MenuItem>

        <Divider sx={{ borderColor: "#2A2A2A", my: 0.5 }} />

        <MenuItem
          onClick={() => {
            handleCloseUserMenu();
            logout();
            notify.success("Đã đăng xuất tài khoản thành công!");
          }}
          sx={{
            py: 1,
            color: "#FF6B6B",
            "&:hover": { backgroundColor: "rgba(255, 107, 107, 0.1)", color: "#FF6B6B" },
          }}
        >
          <ListItemIcon sx={{ color: "#FF6B6B", minWidth: 32 }}>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <Typography sx={{ fontSize: "0.875rem", fontWeight: 600 }}>Đăng xuất</Typography>
        </MenuItem>
      </Menu>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        slotProps={{
          paper: {
            sx: {
              width: 280,
              backgroundColor: "#0A0A0A",
              borderLeft: "1px solid #2A2A2A",
              p: 2,
            },
          },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Logo size="small" />
          <IconButton onClick={handleDrawerToggle} sx={{ color: "#B3B3B3" }}>
            <CloseIcon />
          </IconButton>
        </Box>

        {isAuthenticated && user && (
          <Box sx={{ p: 1.5, mb: 2, borderRadius: "6px", backgroundColor: "#141414", border: "1px solid #2A2A2A" }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <Avatar src={user.avatarUrl} sx={{ width: 36, height: 36, border: "1px solid #E5232F" }}>
                {user.username.charAt(0)}
              </Avatar>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#FFFFFF" }}>
                  {user.username}
                </Typography>
                <Typography sx={{ fontSize: "0.75rem", color: "#6B6B6B" }}>
                  Thành viên VIP
                </Typography>
              </Box>
            </Stack>
          </Box>
        )}

        <List sx={{ pt: 1 }}>
          {navItems.map((nav) => {
            const active = isNavActive(nav.href);
            return (
              <ListItem key={nav.label} disablePadding sx={{ mb: 1 }}>
                <ListItemButton
                  component={Link}
                  href={nav.href}
                  onClick={handleDrawerToggle}
                  sx={{
                    borderRadius: "6px",
                    color: active ? "#E5232F" : "#B3B3B3",
                    backgroundColor: active ? "rgba(229, 35, 47, 0.08)" : "transparent",
                    "&:hover": { backgroundColor: "#141414", color: "#FFFFFF" },
                  }}
                >
                  <ListItemText
                    primary={
                      <Typography sx={{ fontWeight: active ? 700 : 500, fontSize: "0.9375rem" }}>
                        {nav.label}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        <Box sx={{ mt: "auto", pt: 3, borderTop: "1px solid #1F1F1F" }}>
          {!isAuthenticated ? (
            <Stack spacing={1.5}>
              <Link href="/login" style={{ textDecoration: "none", width: "100%" }}>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={handleDrawerToggle}
                  sx={{ height: 40 }}
                >
                  Đăng nhập
                </Button>
              </Link>
              <Link href="/register" style={{ textDecoration: "none", width: "100%" }}>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={handleDrawerToggle}
                  sx={{ height: 40, fontWeight: 600 }}
                >
                  Đăng ký tài khoản
                </Button>
              </Link>
            </Stack>
          ) : (
            <Button
              variant="secondary"
              fullWidth
              onClick={() => {
                handleDrawerToggle();
                logout();
                notify.success("Đã đăng xuất tài khoản!");
              }}
              sx={{ height: 40, color: "#FF6B6B", borderColor: "#FF6B6B" }}
            >
              Đăng xuất
            </Button>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}
