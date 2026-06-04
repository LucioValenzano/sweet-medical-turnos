import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Badge';
import MenuItem from '@mui/material/MenuItem';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircle from '@mui/icons-material/AccountCircle';
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import MoreIcon from '@mui/icons-material/MoreVert';
import swissMedicalLogo from '../assets/swiss-medical-logo-2025.png';

export default function MedicoAppBar({
  title = 'Swiss Medical',
  username = '',
  menuOpen = false,
  onMenuClick,
  onProfileClick,
  onLogoutClick,
}) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mobileMoreAnchorEl, setMobileMoreAnchorEl] = React.useState(null);

  const isMenuOpen = Boolean(anchorEl);
  const isMobileMenuOpen = Boolean(mobileMoreAnchorEl);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMoreAnchorEl(null);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    handleMobileMenuClose();
  };

  const handleProfileClick = () => {
    handleMenuClose();
    onProfileClick?.();
  };

  const handleLogout = () => {
    handleMenuClose();
    onLogoutClick?.();
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMoreAnchorEl(event.currentTarget);
  };

  const mobileMenuId = 'primary-search-account-menu-mobile';
  const renderMobileMenu = (
      <Menu
          anchorEl={mobileMoreAnchorEl}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          id={mobileMenuId}
          keepMounted
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          open={isMobileMenuOpen}
          onClose={handleMobileMenuClose}
      >
        <MenuItem>
          <IconButton size="large" aria-label="show 4 new mails" color="inherit">
            <Badge badgeContent={4} color="error">
              <MailOutlinedIcon/>
            </Badge>
          </IconButton>
          <p>Messages</p>
        </MenuItem>
        <MenuItem>
          <IconButton
              size="large"
              aria-label="show 17 new notifications"
              color="inherit"
          >
            <Badge badgeContent={17} color="error">
              <NotificationsNoneOutlinedIcon />
            </Badge>
          </IconButton>
          <p>Notifications</p>
        </MenuItem>
        <MenuItem onClick={handleProfileMenuOpen}>
          <IconButton
              size="large"
              aria-label="account of current user"
              aria-haspopup="true"
              color="inherit"
          >
            <AccountCircle />
          </IconButton>
          <p>Profile</p>
        </MenuItem>
      </Menu>
  );

  return (
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="fixed" className="medico-topbar" color="transparent">
          <Toolbar className="medico-topbar-toolbar">
            <IconButton
                size="large"
                edge="start"
                color="default"
                aria-label="open drawer"
                aria-expanded={menuOpen ? 'true' : 'false'}
                aria-pressed={menuOpen}
                className="medico-topbar-menu-button"
                onClick={onMenuClick}
            >
              <MenuIcon />
            </IconButton>
            <Box
                component="img"
                src={swissMedicalLogo}
                alt="Swiss Medical"
                className="medico-topbar-logo"
            />
            <Typography
                variant="h6"
                noWrap
                component="div"
                className="medico-topbar-title"
            >
              {title}
            </Typography>
            <Box sx={{ flexGrow: 1 }} />
            {username ? (
              <Typography
                variant="body2"
                component="span"
                className="medico-topbar-username"
              >
                {username}
              </Typography>
            ) : null}
            <Box className="medico-topbar-actions">
              <IconButton size="large" aria-label="show 4 new mails" className="medico-topbar-icon-button">
                <Badge badgeContent={4} color="error">
                  <MailOutlinedIcon />
                </Badge>
              </IconButton>
              <IconButton
                  size="large"
                  aria-label="show 17 new notifications"
                  className="medico-topbar-icon-button"
              >
                <Badge badgeContent={17} color="error">
                  <NotificationsNoneOutlinedIcon />
                </Badge>
              </IconButton>
              <IconButton
                  size="large"
                  edge="end"
                  aria-label="account of current user"
                  aria-haspopup="true"
                  onClick={handleProfileMenuOpen}
                  className="medico-topbar-icon-button"
              >
                <AccountCircle />
              </IconButton>
            </Box>
            <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
              <IconButton
                  size="large"
                  aria-label="show more"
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
        <Toolbar className="medico-topbar-toolbar" />
        {renderMobileMenu}
      </Box>
  );
}
