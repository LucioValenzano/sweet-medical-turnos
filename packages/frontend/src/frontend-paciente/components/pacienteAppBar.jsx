import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Badge from "@mui/material/Badge";
import MenuItem from "@mui/material/MenuItem";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircle from "@mui/icons-material/AccountCircle";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import MoreIcon from "@mui/icons-material/MoreVert";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { useNavigate } from "react-router-dom";
import { useCarrito } from "../components/carritoContext";
import "../styles/components/layout.css";

export default function PacienteAppBar({
  title = "Sweet Medical",
  username = "",
  menuOpen = false,
  onMenuClick,
  onProfileClick,
  notificacionesSinLeer = 0,
}) {
  const navigate = useNavigate();
  const { cantidad } = useCarrito();

  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState(null);

  const isMenuOpen = Boolean(anchorEl);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  const handleProfileMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMobileMenuClose = () => setMobileMoreAnchorEl(null);
  const handleMenuClose = () => {
    setAnchorEl(null);
    handleMobileMenuClose();
  };
  const handleProfileClick = () => {
    handleMenuClose();
    onProfileClick?.();
  };
  const handleMobileMenuOpen = (e) => setMobileMoreAnchorEl(e.currentTarget);

  const menuId = "pac-account-menu";
  const mobileMenuId = "pac-account-menu-mobile";

  const renderMenu = (
    <Menu
      anchorEl={anchorEl}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      id={menuId}
      keepMounted
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      open={isMenuOpen}
      onClose={handleMenuClose}
    >
      <MenuItem onClick={handleProfileClick}>Mi perfil</MenuItem>
      <MenuItem onClick={handleMenuClose}>Cerrar sesión</MenuItem>
    </Menu>
  );

  const renderMobileMenu = (
    <Menu
      anchorEl={mobileMoreAnchorEl}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
      id={mobileMenuId}
      keepMounted
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      open={isMobileMenuOpen}
      onClose={handleMobileMenuClose}
    >
      <MenuItem onClick={() => navigate("/paciente/carrito")}>
        <IconButton size="large" color="inherit">
          <Badge badgeContent={cantidad} color="error">
            <ShoppingCartOutlinedIcon />
          </Badge>
        </IconButton>
        <p>Preselección</p>
      </MenuItem>
      <MenuItem onClick={handleProfileMenuOpen}>
        <IconButton size="large" color="inherit">
          <AccountCircle />
        </IconButton>
        <p>Perfil</p>
      </MenuItem>
    </Menu>
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="fixed" className="pac-topbar" color="transparent">
        <Toolbar className="pac-topbar-toolbar">
          <IconButton
            size="large"
            edge="start"
            color="default"
            aria-label="abrir menú"
            aria-expanded={menuOpen ? "true" : "false"}
            className="pac-topbar-icon-button"
            onClick={onMenuClick}
            sx={{ mr: 1 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{ fontWeight: 700, color: "#a53131", fontSize: "1rem" }}
          >
            {title}
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          {username ? (
            <Typography
              variant="body2"
              component="span"
              className="pac-topbar-username hide-mobile"
            >
              {username}
            </Typography>
          ) : null}

          {/* Botón carrito */}
          <Box className="pac-topbar-actions" sx={{ display: { xs: "none", md: "flex" } }}>
            <button
              className="pac-carrito-btn"
              onClick={() => navigate("/paciente/carrito")}
              aria-label="Ver preselección de turnos"
            >
              <ShoppingCartOutlinedIcon sx={{ fontSize: "1.1rem" }} />
              <span className="pac-carrito-label">Preselección</span>
              {cantidad > 0 && (
                <span className="pac-carrito-badge">{cantidad}</span>
              )}
            </button>

            <IconButton
              size="large"
              aria-label={`${notificacionesSinLeer} notificaciones sin leer`}
              className="pac-topbar-icon-button"
              onClick={() => navigate("/paciente/notificaciones")}
            >
              <Badge badgeContent={notificacionesSinLeer || null} color="error">
                <NotificationsNoneOutlinedIcon />
              </Badge>
            </IconButton>

            <IconButton
              size="large"
              edge="end"
              aria-label="cuenta del usuario"
              aria-controls={menuId}
              aria-haspopup="true"
              onClick={handleProfileMenuOpen}
              className="pac-topbar-icon-button"
            >
              <AccountCircle />
            </IconButton>
          </Box>

          {/* Mobile: ícono carrito visible siempre */}
          <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center", gap: 0.5 }}>
            <IconButton
              size="large"
              onClick={() => navigate("/paciente/carrito")}
              aria-label="Ver preselección"
              className="pac-topbar-icon-button"
            >
              <Badge badgeContent={cantidad || null} color="error">
                <ShoppingCartOutlinedIcon />
              </Badge>
            </IconButton>
            <IconButton
              size="large"
              aria-label="más opciones"
              aria-controls={mobileMenuId}
              aria-haspopup="true"
              onClick={handleMobileMenuOpen}
              color="inherit"
            >
              <MoreIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>
      <Toolbar className="pac-topbar-toolbar" />
      {renderMobileMenu}
      {renderMenu}
    </Box>
  );
}