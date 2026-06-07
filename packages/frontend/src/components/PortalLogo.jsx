import logo from "../assets/swiss-medical-logo-2025.png";

export default function PortalLogo({ className = "portal-logo" }) {
  return <img src={logo} alt="Swiss Medical" className={className} />;
}
