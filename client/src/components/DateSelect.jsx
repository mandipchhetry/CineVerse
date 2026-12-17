import React, { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import BlurCircle from "../components/BlurCircle";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const DateSelect = ({ dateTime, id }) => {
  const dates = Object.keys(dateTime || {});
  const [selected, setSelected] = useState(dates[0] || null);

  const navigate = useNavigate();

  const onBookHandler = () => {
    if (!selected) {
      return toast.error("Please select a date");
    }
    navigate(`/movies/${id}/${selected}`);
    window.scrollTo(0, 0);
  };

  return (
    <div id="dateSelect" className="pt-30">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 relative p-8 bg-surface-light border border-white/5 rounded-xl">
        <BlurCircle top="-100px" left="-100px" />
        <BlurCircle top="100px" right="0px" />

        <div className="flex items-center gap-3">
          <div className="w-1 h-5 bg-primary rounded-full" />
          <p className="text-base font-bold">Choose Date</p>
        </div>

        <div className="flex items-center gap-6 text-sm mt-5 md:mt-0">
          <ChevronLeftIcon className="w-5 h-5 cursor-pointer text-gray-500 hover:text-white transition" />

          <span className="grid grid-cols-3 md:flex flex-wrap md:max-w-lg gap-3">
            {dates.map((date) => (
              <button
                key={date}
                onClick={() => setSelected(date)}
                className={`flex flex-col items-center justify-center h-14 w-14 aspect-square rounded-lg transition-all cursor-pointer
                ${
                  selected === date
                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                    : "bg-white/5 hover:bg-white/10 border border-white/10"
                }`}
              >
                <span className="text-xs">
                  {new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
                    weekday: "short",
                  })}
                </span>
                <span className="font-semibold">
                  {new Date(date + "T00:00:00").getDate()}
                </span>
              </button>
            ))}
          </span>

          <ChevronRightIcon className="w-5 h-5 cursor-pointer text-gray-500 hover:text-white transition" />
        </div>

        <button
          onClick={onBookHandler}
          className="bg-primary text-white px-8 py-2.5 mt-6 md:mt-0 rounded-full hover:bg-primary-dull transition-all cursor-pointer font-semibold text-sm active:scale-95"
        >
          Book Now
        </button>
      </div>
    </div>
  );
};

export default DateSelect;
