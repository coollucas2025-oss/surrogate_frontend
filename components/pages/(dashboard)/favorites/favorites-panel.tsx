"use client";
import ProfileCard from "@/components/common/cards/ProfileCard";
import { useFavorites } from "@/api";
import { useBlockedUsers } from "@/api/blockReport";

export default function FavoritesPanel() {
  const { data: favorites, isLoading: favoritesLoading } = useFavorites();
  const { data: blockedUsers, isLoading: blockedUsersLoading } = useBlockedUsers();

  const isLoading = favoritesLoading || blockedUsersLoading;

  if (isLoading)
    return (
      <div className="h-full grid place-items-center">
        <p className="text-coral-red">Loading...</p>
      </div>
    );

  // Filter out blocked users from favorites
  const filteredFavorites = favorites?.filter(favorite => {
    // If blockedUsers is undefined or empty, show all favorites
    if (!blockedUsers || blockedUsers.length === 0) return true;
    // Check if the favorite is not in the blocked users list
    return !blockedUsers.some(blockedUser => blockedUser.id === favorite.id);
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {filteredFavorites && filteredFavorites.length > 0 ? (
        filteredFavorites.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
          />
        ))
      ) : (
        <p className="text-coral-red text-lg font-normal text-center md:text-left font-sat py-4 md:py-2 md:w-[330px]">
          Your list is empty. Add someone today.
        </p>
      )}
    </div>
  );
}
