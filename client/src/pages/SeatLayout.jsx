import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import { ArrowRightIcon, ClockIcon } from "lucide-react";
import isoTimeFormat from "../lib/isoTimeFormat";
import { toast } from "react-hot-toast";
import BlurCircle from "../components/BlurCircle";
import { useAppContext } from "../context/AppContext";

const SeatLayout = () => {
  const seatTiers = [
    { label: "PREMIUM", rows: ["A", "B"], price: "₹₹" },
    { label: "STANDARD", rows: ["C", "D"], price: "₹" },
    { label: "ECONOMY", rows: ["E", "F"], price: "₹" },
  ];

  const { id, date } = useParams();
  const navigate = useNavigate();
  const { axios, user, getToken } = useAppContext();

  const [show, setShow] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);

  /* ================= FETCH SHOW ================= */
  const getShow = async () => {
    try {
      const { data } = await axios.get(`/api/show/${id}`);
      if (data.success) {
        setShow(data);
      } else {
        toast.error("Show not found");
      }
    } catch (error) {
      console.log(error);
    }
  };

  /* ============ FETCH OCCUPIED SEATS ============= */
  const getOccupiedSeats = async () => {
    try {
      const { data } = await axios.get(
        `/api/booking/seats/${selectedTime.showId}`
      );

      if (data.success) {
        setOccupiedSeats(data.occupiedSeats);
      }
    } catch (error) {
      console.log(error);
    }
  };

  /* ================= SEAT CLICK ================= */
  const handleSeatClick = (seatId) => {
    if (!selectedTime) {
      return toast("Please select time first");
    }

    if (occupiedSeats.includes(seatId)) {
      return toast("This seat is already booked");
    }

    setSelectedSeats((prev) => {
      // Unselect seat
      if (prev.includes(seatId)) {
        return prev.filter((seat) => seat !== seatId);
      }

      // Limit reached
      if (prev.length >= 5) {
        toast("You can only select 5 seats");
        return prev;
      }

      // Select seat
      return [...prev, seatId];
    });
  };

  const bookTickets = async () => {
    try {
      if (!user) return toast.error("Please login to proceed");

      if (!selectedTime || !selectedSeats.length)
        return toast.error("Please select a time and seats");

      const { data } = await axios.post(
        "/api/booking/create",
        {
          showId: selectedTime.showId,
          selectedSeats,
        },
        {
          headers: {
            Authorization: `Bearer ${await getToken()}`,
          },
        }
      );
      if (data.success) {
        window.location.href = data.url
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  /* ================= RENDER SEATS ================= */
  const renderSeats = (row, count = 9) => (
    <div key={row} className="flex gap-1.5 mt-2">
      <span className="w-6 text-xs text-gray-500 flex items-center justify-center font-medium">{row}</span>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {Array.from({ length: count }, (_, i) => {
          const seatId = `${row}${i + 1}`;
          const isSelected = selectedSeats.includes(seatId);
          const isOccupied = occupiedSeats.includes(seatId);

          return (
            <button
              key={seatId}
              disabled={isOccupied}
              onClick={() => handleSeatClick(seatId)}
              className={`h-8 w-8 rounded-md text-[10px] font-medium transition-all duration-200
                ${isOccupied && "bg-red-500/20 text-red-400 border border-red-500/30 cursor-not-allowed"}
                ${!isOccupied && isSelected && "bg-primary text-white shadow-md shadow-primary/30 scale-105"}
                ${!isOccupied &&
                !isSelected &&
                "border border-white/10 hover:border-primary/50 hover:bg-primary/10 text-gray-400 hover:text-white"
                }
              `}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );

  /* ================= EFFECTS ================= */
  useEffect(() => {
    getShow();
  }, []);

  useEffect(() => {
    if (selectedTime) {
      setSelectedSeats([]);
      getOccupiedSeats();
    }
  }, [selectedTime]);

  /* ================= SAFETY GUARDS ================= */
  if (!show) return <Loading />;

  if (!show.dateTime?.[date]) {
    return (
      <p className="text-center mt-40 text-gray-400">
        No shows available for this date
      </p>
    );
  }

  return (
    <div className="flex flex-col md:flex-row px-6 md:px-16 lg:px-40 py-30 md:pt-50 gap-8">
      {/* Timings */}
      <div className="w-60 bg-surface-light border border-white/5 rounded-xl py-8 h-max md:sticky md:top-[30px]">
        <div className="flex items-center gap-2 px-6 mb-6">
          <div className="w-1 h-5 bg-primary rounded-full" />
          <p className="text-base font-bold">Available Timings</p>
        </div>

        <div className="space-y-1">
          {show.dateTime[date].map((item) => (
            <div
              key={item.time}
              onClick={() => setSelectedTime(item)}
              className={`flex items-center gap-2 px-6 py-2.5 cursor-pointer transition-all
                ${selectedTime?.time === item.time
                  ? "bg-primary text-white border-l-2 border-primary"
                  : "hover:bg-white/5 border-l-2 border-transparent"
                }
              `}
            >
              <ClockIcon className="w-4 h-4" />
              <p className="text-sm font-medium">{isoTimeFormat(item.time)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Seats */}
      <div className="relative flex-1 flex flex-col items-center max-md:mt-8">
        <BlurCircle top="-100px" left="-100px" />
        <BlurCircle bottom="0" right="0" />

        <h1 className="text-2xl font-bold mb-6">Select Your Seats</h1>

        {/* Curved Screen */}
        <div className="w-64 md:w-80 mb-2">
          <div className="h-1 bg-gradient-to-r from-transparent via-primary to-transparent rounded-full" />
          <div className="h-6 border-x border-t border-white/10 rounded-t-[100%] bg-gradient-to-b from-primary/5 to-transparent" />
        </div>
        <p className="text-gray-500 text-xs tracking-widest mb-8">SCREEN</p>

        {/* Seat Tiers */}
        <div className="flex flex-col gap-6 mb-6">
          {seatTiers.map((tier, i) => (
            <div key={i} className="flex flex-col">
              <span className="text-[10px] text-gray-500 tracking-widest font-medium mb-2 text-center">
                {tier.label}
              </span>
              <div className="flex flex-col gap-1">
                {tier.rows.map((row) => renderSeats(row))}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-6 mt-6 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded border border-white/10" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-primary" />
            <span>Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-red-500/20 border border-red-500/30" />
            <span>Booked</span>
          </div>
        </div>
      </div>

      {/* Floating Summary Bar */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-white/10 px-6 md:px-16 lg:px-40 py-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-gray-500">Selected Seats</p>
                <p className="text-sm font-semibold text-primary">{selectedSeats.join(", ")}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Tickets</p>
                <p className="text-sm font-semibold">{selectedSeats.length}</p>
              </div>
            </div>

            <button
              onClick={bookTickets}
              className="flex items-center gap-2 px-8 py-2.5 text-sm rounded-full font-semibold bg-primary hover:bg-primary-dull transition active:scale-95 cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRightIcon strokeWidth={2.5} className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatLayout;