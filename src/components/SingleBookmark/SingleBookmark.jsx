import { useNavigate, useParams } from "react-router-dom";
import { useBookmark } from "../context/BookmarkListContext";
import { useEffect } from "react";
import Loader from "../Loader/Loader";
import ReactCountryFlag from "react-country-flag";

function SingleBookmark() {
  const { id } = useParams();
  const { getBookmark, isLoading, currentBookmark } = useBookmark();
  useEffect(() => {
    getBookmark(id);
  }, [id]);
  const navigate = useNavigate();

  if (isLoading || !currentBookmark) return <Loader />;
  return (
    <div>
      <h2>{currentBookmark.cityName}</h2>
      <button className="btn btn--back" onClick={() => navigate(-1)}>
        &larr; Back
      </button>
      <div className="bookmarkItem ">
        <ReactCountryFlag svg countryCode={currentBookmark.countryCode} />
        &nbsp; <strong>{currentBookmark.cityName}</strong> &nbsp;
        <span>{currentBookmark.country}</span>
      </div>
    </div>
  );
}

export default SingleBookmark;
