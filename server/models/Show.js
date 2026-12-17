import mongoose from "mongoose";

const showSchema = new mongoose.Schema(
  {
    movie: {
      type: String,
      ref: "Movie",
      required: true,
    },
    showDateTime: { type: Date, required: true },
    showPrice: { type: Number, required: true },
    occupiedSeats: { type: Object, default: {} },
  },
  { minimize: false, timestamps: true }
);

showSchema.index({ showDateTime: 1 });
showSchema.index({ movie: 1, showDateTime: 1 });

const Show = mongoose.models.Show || mongoose.model("Show", showSchema);
export default Show;
