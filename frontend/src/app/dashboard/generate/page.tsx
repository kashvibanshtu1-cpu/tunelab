import SongForm from "@/components/song/SongForm";

interface PageProps {
  searchParams: { prompt?: string };
}

export default function GeneratePage({ searchParams }: PageProps) {
  const carriedPrompt = searchParams.prompt ?? "";

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-lab-ink mb-2">New song</h1>
      <p className="text-sm text-lab-muted mb-10">
        Describe what you want — genre, mood, language, feeling. The more
        detail you give, the better the result.
      </p>
      <SongForm initialPrompt={carriedPrompt} />
    </div>
  );
}