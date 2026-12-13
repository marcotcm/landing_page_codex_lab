import styles from './ShinyText.module.css';

export default function ShinyText({
  text,
  children,
  disabled = false,
  speed = 3.2,
  className = '',
}) {
  const content = children ?? text;
  return (
    <span
      className={`${styles.shinyText} ${disabled ? styles.disabled : ''} ${className}`.trim()}
      style={{ '--shine-duration': `${speed}s` }}
    >
      {content}
    </span>
  );
}
