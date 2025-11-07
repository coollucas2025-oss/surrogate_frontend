export default function Loading() {
  return (
    <>
      <div className="min-h-[70vh] grid place-items-center">
        <div
          className="w-10 h-10 border-4 border-bright-turquoise border-t-transparent rounded-full animate-spin"
          role="status"
          aria-label="Loading"
        />
      </div>
    </>
  );
}
