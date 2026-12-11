export default function Home() {
  return (
    <div className="flex flex-1 items-center justify-center px-6">
      <main className="flex max-w-xl flex-col gap-4">
        <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">
          Foliostead
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Foliostead.app is live.
        </h1>
        <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Next.js starter for the new project. This deploy is the base to build
          on.
        </p>
      </main>
    </div>
  );
}
