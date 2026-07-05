import * as React from "react";
import { useNavigate } from "react-router-dom";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import MenuItem from "@mui/material/MenuItem";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import AccountCircle from "@mui/icons-material/AccountCircle";
import PortalAppBar from "../../components/PortalAppBar";
import RoleSwitcherDropdown from "../../components/RoleSwitcherDropdown";

export default function MedicoAppBar({
  username = "",
  menuOpen = false,
  onMenuClick,
  onProfileClick,
  notificacionesSinLeer = 0,
}) {
  const navigate = useNavigate();

  const desktopActions = (
    <>
      <RoleSwitcherDropdown />
      <IconButton
        size="large"
        aria-label={`${notificacionesSinLeer} notificaciones médicas sin leer`}
        className="portal-topbar-icon-button"
        onClick={() => navigate("/notificaciones")}
      >
        <Badge badgeContent={notificacionesSinLeer || null} color="error">
          <NotificationsNoneOutlinedIcon />
        </Badge>
      </IconButton>
    </>
  );

  const profileActions = (
    <>
      {username ? <span className="portal-topbar-username">{username}</span> : null}
      <IconButton
        size="large"
        edge="end"
        aria-label="Cuenta del usuario"
        aria-haspopup="menu"
        onClick={onProfileClick}
        className="portal-topbar-icon-button"
      >
        <AccountCircle />
      </IconButton>
    </>
  );

  const mobileMenuItems = (
    <>
      <MenuItem onClick={() => navigate("/notificaciones")}>
        <IconButton size="large" aria-label="Abrir notificaciones" color="inherit">
          <Badge badgeContent={notificacionesSinLeer || null} color="error">
            <NotificationsNoneOutlinedIcon />
          </Badge>
        </IconButton>
        <p>Notificaciones</p>
      </MenuItem>
      <MenuItem
        onClick={() => {
          onProfileClick?.();
        }}
      >
        <IconButton size="large" aria-label="Abrir perfil" color="inherit">
          <AccountCircle />
        </IconButton>
        <p>Perfil</p>
      </MenuItem>
    </>
  );

  return (
    <PortalAppBar
      username={username}
      menuOpen={menuOpen}
      onMenuClick={onMenuClick}
      onProfileClick={onProfileClick}
      desktopActions={desktopActions}
      profileActions={profileActions}
      mobileMenuItems={mobileMenuItems}
    />
  );
}
