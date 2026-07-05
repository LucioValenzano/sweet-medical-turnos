import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircle from "@mui/icons-material/AccountCircle";
import MoreIcon from "@mui/icons-material/MoreVert";
import PortalLogo from "./PortalLogo";

export default function PortalAppBar({
  username = "",
  menuOpen = false,
  onMenuClick,
  onProfileClick,
  desktopActions = null,
  profileActions = null,
  mobileActions = null,
  mobileMenuItems = null,
}) {
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState(null);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  const handleMobileMenuClose = () => setMobileMoreAnchorEl(null);
  const handleMobileMenuOpen = (event) => setMobileMoreAnchorEl(event.currentTarget);

  const mobileMenuId = "portal-account-menu-mobile";
  const hasMobileMenu = mobileMenuItems || onProfileClick;
  const menuButtonControls = hasMobileMenu && isMobileMenuOpen ? mobileMenuId : undefined;

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="fixed" className="portal-topbar" color="transparent" elevation={0}>
        <Toolbar className="portal-topbar-toolbar">
          <IconButton
            size="large"
            edge="start"
            color="default"
            aria-label="Abrir menú lateral"
            aria-expanded={menuOpen ? "true" : "false"}
            aria-pressed={menuOpen}
            className="portal-topbar-menu-button"
            onClick={onMenuClick}
          >
            <MenuIcon />
          </IconButton>

          <PortalLogo className="portal-logo" />

          <Box sx={{ flexGrow: 1 }} />

          <Box className="portal-topbar-right">
            {!profileActions && username ? (
              <Typography
                variant="body2"
                component="span"
                className="portal-topbar-username hide-mobile"
              >
                {username}
              </Typography>
            ) : null}

            {desktopActions ? (
              <Box className="portal-topbar-actions">{desktopActions}</Box>
            ) : null}

            {profileActions ? (
              <Box className="portal-topbar-profile hide-mobile">{profileActions}</Box>
            ) : null}
          </Box>

          {mobileActions}

          {hasMobileMenu ? (
            <Box sx={{ display: { xs: "flex", md: "none" } }}>
              <IconButton
                size="large"
                aria-label="Más opciones"
                aria-controls={menuButtonControls}
                aria-haspopup="true"
                aria-expanded={isMobileMenuOpen ? "true" : "false"}
                onClick={handleMobileMenuOpen}
                color="inherit"
                className="portal-topbar-icon-button"
              >
                <MoreIcon />
              </IconButton>
            </Box>
          ) : null}
        </Toolbar>
      </AppBar>

      <Toolbar className="portal-topbar-toolbar" />

      {hasMobileMenu ? (
        <Menu
          anchorEl={mobileMoreAnchorEl}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
          id={mobileMenuId}
          keepMounted
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          open={isMobileMenuOpen}
          onClose={handleMobileMenuClose}
        >
          {mobileMenuItems}
          {!mobileMenuItems && onProfileClick ? (
            <MenuItem
              onClick={() => {
                handleMobileMenuClose();
                onProfileClick();
              }}
            >
              <IconButton size="large" color="inherit" aria-label="Abrir perfil">
                <AccountCircle />
              </IconButton>
              <p>Perfil</p>
            </MenuItem>
          ) : null}
        </Menu>
      ) : null}
    </Box>
  );
}
