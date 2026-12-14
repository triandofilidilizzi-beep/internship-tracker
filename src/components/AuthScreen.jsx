export default function AuthScreen({ title, children, recovery }) {
  return (
    <section className="mx-auto grid max-w-md gap-5 py-4 sm:py-7">
      <h1 className="m-0 text-3xl sm:text-4xl">{title}</h1>
      {children}
      <p className="m-0 text-pretty text-sm leading-relaxed text-tertiary">
        Данные хранятся в вашем браузере. Используйте вымышленные данные и пароль, который не используете в других сервисах.
      </p>
      {recovery}
    </section>
  )
}
