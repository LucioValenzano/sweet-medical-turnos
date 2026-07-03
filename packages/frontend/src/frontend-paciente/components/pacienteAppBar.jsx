import * as React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import MenuItem from "@mui/material/MenuItem";
import Menu from "@mui/material/Menu";
import AccountCircle from "@mui/icons-material/AccountCircle";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import { useNavigate } from "react-router-dom";
import { useCarrito } from "../components/carritoContext";
import PortalAppBar from "../../components/PortalAppBar";
import RoleSwitcherDropdown from "../../components/RoleSwitcherDropdown";
import { authService } from "../../services/authService";

export default function PacienteAppBar({
  username = "",
  menuOpen = false,
  onMenuClick,
  onProfileClick,
  notificacionesSinLeer = 0,
}) {
  const navigate = useNavigate();
  const { cantidad } = useCarrito();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const isMenuOpen = Boolean(anchorEl);

  const handleProfileMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleLogout = () => {
    handleMenuClose();
    authService.logout();
    navigate("/login", { replace: true });
  };
  const handleProfileClick = () => {
    handleMenuClose();
    onProfileClick?.();
  };

  const desktopActions = (
    <>
      <RoleSwitcherDropdown />
      <button
        type="button"
        className="pac-carrito-btn"
        onClick={() => navigate("/paciente/carrito")}
        aria-label="Ver preseleccion de turnos"
        title="Ver preselección de turnos"
      >
        <ShoppingCartOutlinedIcon sx={{ fontSize: "1.1rem" }} />
        <span className="pac-carrito-label">Preseleccion</span>
        {cantidad > 0 ? <span className="pac-carrito-badge">{cantidad}</span> : null}
      </button>

      <IconButton
        size="large"
        aria-label={`${notificacionesSinLeer} notificaciones sin leer`}
        className="portal-topbar-icon-button"
        onClick={() => navigate("/paciente/notificaciones")}
      >
        <Badge badgeContent={notificacionesSinLeer || null} color="error">
          <NotificationsNoneOutlinedIcon />
        </Badge>
      </IconButton>

      <IconButton
        size="large"
        edge="end"
        aria-label="Cuenta del usuario"
        aria-haspopup="true"
        aria-expanded={isMenuOpen ? "true" : "false"}
        onClick={handleProfileMenuOpen}
        className="portal-topbar-icon-button"
      >
        <AccountCircle />
      </IconButton>
    </>
  );

  const mobileActions = (
    <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center" }}>
      <IconButton
        size="large"
        onClick={() => navigate("/paciente/carrito")}
        aria-label="Ver preseleccion"
        title="Ver preselección"
        className="portal-topbar-icon-button"
      >
        <Badge badgeContent={cantidad || null} color="error">
          <ShoppingCartOutlinedIcon />
        </Badge>
      </IconButton>
    </Box>
  );

  const mobileMenuItems = (
    <>
      <MenuItem onClick={() => navigate("/paciente/carrito")}>
        <IconButton size="large" color="inherit" aria-label="Abrir preselección">
          <Badge badgeContent={cantidad || null} color="error">
            <ShoppingCartOutlinedIcon />
          </Badge>
        </IconButton>
        <p>Preseleccion</p>
      </MenuItem>
      <MenuItem onClick={() => navigate("/paciente/notificaciones")}>
        <IconButton size="large" color="inherit" aria-label="Abrir notificaciones">
          <Badge badgeContent={notificacionesSinLeer || null} color="error">
            <NotificationsNoneOutlinedIcon />
          </Badge>
        </IconButton>
        <p>Notificaciones</p>
      </MenuItem>
      <MenuItem onClick={handleProfileClick}>
        <IconButton size="large" color="inherit" aria-label="Abrir perfil">
          <AccountCircle />
        </IconButton>
        <p>Perfil</p>
      </MenuItem>
    </>
  );

  return (
    <>
      <PortalAppBar
        username={username}
        menuOpen={menuOpen}
        onMenuClick={onMenuClick}
        desktopActions={desktopActions}
        mobileActions={mobileActions}
        mobileMenuItems={mobileMenuItems}
      />

      <Menu
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        keepMounted
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        open={isMenuOpen}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleProfileClick}>Mi perfil</MenuItem>
        <MenuItem onClick={handleLogout}>Cerrar sesión</MenuItem>
      </Menu>
    </>
  );
}
