import styles from "./Header.module.css";

function Header({ onSimulate, isSimulating }) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.logo}>SV</div>

        <div>
          <h1>Shoppable Video</h1>

          <p>Analytics Dashboard</p>
        </div>
      </div>

      <button
        type="button"
        className={styles.simulateButton}
        onClick={onSimulate}
        disabled={isSimulating}
      >
        {isSimulating
          ? "Simulating..."
          : "Simulate Traffic"}
      </button>
    </header>
  );
}

export default Header;