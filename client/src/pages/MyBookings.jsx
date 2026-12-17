import React, { useEffect, useState } from "react";
import Loading from "../components/Loading";
import BlurCircle from "../components/BlurCircle";
import timeFormat from "../lib/timeformat";
import { dateFormat } from "../lib/dateFormat";
import { useAppContext } from "../context/AppContext";
import { Link } from "react-router-dom";

const MyBookings = () => {
  const { axios, getToken, user, image_base_url } = useAppContext();
  const currency = import.meta.env.VITE_CURRENCY;

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const getMyBookings = async () => {
    try {
      setIsLoading(true);

      const { data } = await axios.get("/api/user/bookings", {
        headers: {
          Authorization: `Bearer ${await getToken()}`,
        },
      });

      if (data.success) {
        setBookings(data.bookings);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) getMyBookings();
  }, [user]);

  return !isLoading ? (
    <div className="relative px-6 md:px-16 lg:px-24 xl:px-44 pt-28 pb-20">
      <BlurCircle bottom="0px" left="100px" />
      <BlurCircle bottom="0px" left="600px" />

      <div className="flex items-center gap-3 mb-8">
        <div className="w-1 h-6 bg-primary rounded-full" />
        <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
      </div>

      {bookings.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center mt-24 mb-32">

          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <span className="text-4xl">🎟️</span>
          </div>

          <h2 className="text-xl font-bold mb-2">
            No bookings yet
          </h2>

          <p className="text-gray-500 max-w-md mb-6 text-sm">
            Looks like you haven't booked any tickets yet.
            Explore movies and book your first show!
          </p>

          <Link
            to="/movies"
            className="inline-block px-8 py-2.5 rounded-full bg-primary font-semibold text-sm hover:bg-primary-dull transition"
          >
            Explore Movies
          </Link>
        </div>
      )}
      {bookings.map((item, index) => (
        <div
          key={index}
          className="group flex flex-col md:flex-row justify-between bg-surface-light border border-white/5 rounded-2xl mt-4 p-4 max-w-3xl hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-300"
        >
          <div className="flex flex-col md:flex-row w-full">
            <img
              src={item.show?.movie?.poster_path ? image_base_url + item.show.movie.poster_path : ""}
              alt=""
              className="w-full md:w-44 aspect-video object-cover object-bottom rounded-xl"
            />

            <div className="flex flex-col p-4 flex-1">
              <p className="text-lg font-bold">
                {item.show?.movie?.title || "Movie unavailable"}
              </p>

              <p className="text-gray-500 text-sm">
                {item.show?.movie?.runtime ? timeFormat(item.show.movie.runtime) : ""}
              </p>

              <p className="text-gray-500 text-sm mt-auto">
                {item.show?.showDateTime ? dateFormat(item.show.showDateTime) : ""}
              </p>
            </div>

            <div className="flex flex-col md:items-end md:text-right justify-between p-4">
              <div className="flex items-center gap-4">
                <p className="text-2xl font-bold text-primary mb-3">
                  {currency}
                  {item.amount}
                </p>

                {!item.isPaid && (
                  <a href={item.paymentLink} className="bg-primary px-5 py-2 mb-3 text-sm rounded-full font-semibold hover:bg-primary-dull transition shadow">
                    Pay Now
                  </a>
                )}
              </div>

              <div className="text-sm mt-3 pt-3 border-t border-white/10 space-y-1">
                <p>
                  <span className="text-gray-500">Total Tickets:</span>{" "}
                  {item.bookedSeats.length}
                </p>

                <p>
                  <span className="text-gray-500">Seat Number:</span>{" "}
                  {item.bookedSeats.join(", ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <Loading />
  );
};

export default MyBookings;