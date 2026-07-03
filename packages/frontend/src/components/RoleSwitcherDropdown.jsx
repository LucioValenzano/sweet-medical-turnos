import { useNavigate } from "react-router-dom";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { authService } from "../services/authService";
import "./roleSwitcherDropdown.css";

const ROLE_LABELS = {
  superadmin: "Superadmin",
  medico: "Médico",
  paciente: "Paciente",
};

export default function RoleSwitcherDropdown() {
  const navigate = useNavigate();
  const roles = authService.getRoles();
  const activeRole = authService.getActiveRole();

  if (roles.length <= 1) {
    return null;
  }

  function handleChange(event) {
    const role = event.target.value;
    authService.setActiveRole(role);
    navigate(authService.getRouteForRole(role));
  }

  return (
    <FormControl size="small" className="role-switcher-dropdown">
      <label htmlFor="role-switcher-select" className="sr-only">Seleccionar portal</label>
      <Select
        id="role-switcher-select"
        value={activeRole}
        onChange={handleChange}
        displayEmpty
        aria-label="Seleccionar portal"
        title="Seleccionar portal"
      >
        {roles.map((role) => (
          <MenuItem key={role} value={role}>
            {ROLE_LABELS[role] ?? role}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
