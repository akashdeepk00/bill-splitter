import { avatarDataUri } from "@/lib/avatar";

interface MemberAvatarProps {
  name: string;
  size?: number;
  className?: string;
}

export function MemberAvatar({ name, size = 40, className = "" }: MemberAvatarProps) {
  return (
    <img
      src={avatarDataUri(name, size)}
      width={size}
      height={size}
      alt={name}
      className={`rounded-full flex-shrink-0 ${className}`}
      style={{ imageRendering: "crisp-edges" }}
    />
  );
}
