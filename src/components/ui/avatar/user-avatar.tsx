import type { User } from "@/types/entity";
import { Avatar, AvatarFallback, AvatarImage } from "../avatar";

type UserAvatarProps = {
  user?: User;
  size?: "default" | "sm" | "lg";
  className?: string;
  onClick?: () => void;
  isLoading?: boolean;
};

export const UserAvatar = ({
  user,
  size,
  className,
  onClick,
  isLoading,
}: UserAvatarProps) => {
  const initials = getInitials(user?.name);

  return (
    <Avatar className={className} size={size} onClick={onClick}>
      {isLoading ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="size-4 animate-spin rounded-full border-2 border-border border-t-highlight" />
        </div>
      ) : (
        <>
          <AvatarImage src={user?.imgURL || undefined} alt="user avatar" />

          <AvatarFallback
            className="bg-secondary text-foreground font-medium"
          >
            {initials}
          </AvatarFallback>
        </>
      )}
    </Avatar>
  );
};

function getInitials(name?: string) {
  const words = name?.trim().split(/\s+/).filter(Boolean);
  return words?.length ? words.slice(0, 2).map(word => word[0].toUpperCase()).join("") : "–";
}
