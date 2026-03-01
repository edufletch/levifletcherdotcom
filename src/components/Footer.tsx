export default function Footer() {
  return (
    <footer
      style={{
        textAlign: "center",
        padding: "2rem",
        borderTop: "1px solid var(--border-color)",
        marginTop: "auto",
      }}
    >
      <p>
        &copy; {new Date().getFullYear()} Levi Fletcher. All rights reserved.
      </p>
    </footer>
  );
}
