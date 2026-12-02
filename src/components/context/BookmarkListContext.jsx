import { createContext, useContext, useEffect, useState } from "react";
import useFetch from "../../hooks/useFetch";
import axios from "axios";
import toast from "react-hot-toast";
import { useReducer } from "react";
const BookmarkContext = createContext();

const Based_url = "http://localhost:5000";

export default function BookmarkListProvider({ children }) {
  const initialState = {
    bookmarks: [],
    isLoading: false,
    currentBookmark: null,
    error: null,
  };

  function bookmarkReducer(state, action) {
    switch (action.type) {
      case "loading":
        return { ...state, isLoading: true };
      case "bookmarks/loaded":
        return { ...state, bookmarks: action.payload, isLoading: false };
      case "bookmark/loaded":
        return { ...state, currentBookmark: action.payload, isLoading: false };
      case "bookmark/created":
        return {
          ...state,
          isLoading: false,
          bookmarks: [...state.bookmarks, action.payload],
          currentBookmark: action.payload,
        };
      case "bookmark/deleted":
        return {
          ...state,
          bookmarks: state.bookmarks.filter(
            (item) => item.id !== action.payload
          ),
          currentBookmark: null,
          isLoading: false,
        };
      case "rejected":
        return { ...state, error: action.payload, isLoading: false };
      default:
        throw new Error("unkon action");
    }
  }
  const [{ bookmarks, isLoading, currentBookmark }, dispatch] = useReducer(
    bookmarkReducer,
    initialState
  );

  useEffect(() => {
    async function fetchBookmarkList() {
      dispatch({ type: "loading" });
      try {
        const { data } = await axios.get(`${Based_url}/bookmarks`);
        dispatch({ type: "bookmarks/loaded", payload: data });
      } catch (error) {
        toast.error(error.message);
        dispatch({ type: "rejected", payload: error.message });
      }
    }
    fetchBookmarkList();
  }, []);

  async function getBookmark(id) {
    if (Number(id) === currentBookmark?.id) return;
    dispatch({ type: "loading" });
    try {
      const { data } = await axios.get(`${Based_url}/bookmarks/${id}`);
      dispatch({ type: "bookmark/loaded", payload: data });
    } catch (error) {
      toast.error(error.message);
      dispatch({ type: "rejected", payload: error.message });
    }
  }
  async function creatBookmark(newBookmark) {
    dispatch({ type: "loading" });
    try {
      const { data } = await axios.post(`${Based_url}/bookmarks/`, newBookmark);
      dispatch({ type: "bookmark/created", payload: data });
      console.log(currentBookmark);
    } catch (error) {
      toast.error(error.message);
      dispatch({ type: "rejected", payload: error.message });
    }
  }

  async function deleteBookmark(id) {
    dispatch({ type: "loading" });
    try {
      await axios.delete(`${Based_url}/bookmarks/${id}`);
      dispatch({ type: "bookmark/deleted", payload: id });
    } catch (error) {
      toast.error(error.message);
      dispatch({ type: "rejected", payload: error.message });
    }
  }

  return (
    <BookmarkContext.Provider
      value={{
        isLoading,
        bookmarks,
        getBookmark,
        currentBookmark,
        creatBookmark,
        deleteBookmark,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmark() {
  return useContext(BookmarkContext);
}
