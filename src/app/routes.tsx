import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./Layout";
import { HomePage } from "../features/home/HomePage";
import { SchedulePage } from "../features/schedule/SchedulePage";
import { SearchPage } from "../features/search/SearchPage";
import { AnimeDetailPage } from "../features/anime-detail/AnimeDetailPage";
import { FavoritesPage } from "../features/favorites/FavoritesPage";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/schedule", element: <SchedulePage /> },
      { path: "/search", element: <SearchPage /> },
      { path: "/anime/:id", element: <AnimeDetailPage /> },
      { path: "/favorites", element: <FavoritesPage /> },
    ],
  },
]);
