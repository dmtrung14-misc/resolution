interface CommentGifProps {
  gifUrl?: string;
  gifProvider?: 'giphy';
  gifId?: string;
  className?: string;
  onClick?: () => void;
}

export default function CommentGif({
  gifUrl,
  gifProvider,
  gifId,
  className = '',
  onClick,
}: CommentGifProps) {
  if (gifProvider === 'giphy' && gifId) {
    return (
      <iframe
        src={`https://giphy.com/embed/${encodeURIComponent(gifId)}`}
        title="GIPHY GIF"
        height="256"
        className={`w-full border-0 ${className}`}
        allowFullScreen
        loading="lazy"
      />
    );
  }

  if (gifUrl) {
    return (
      <img
        src={gifUrl}
        alt="GIF"
        className={`rounded-lg max-w-full h-auto ${className}`}
        onClick={onClick}
      />
    );
  }

  return null;
}
