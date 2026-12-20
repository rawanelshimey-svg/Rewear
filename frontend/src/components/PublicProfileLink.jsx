import React from "react";
import { Link } from "react-router-dom";
import "../assets/styles/PublicProfile.css";

export default function PublicProfileLink({ user, fallback = "ReWear member" }) {
  const id = typeof user === "string" ? user : String(user?._id || user?.id || "");
  const name = user?.name || fallback;
  if (!/^[a-f0-9]{24}$/i.test(id)) return <bdi>{name}</bdi>;
  return <Link className="rewear-member-link" to={`/member/${id}`} onPointerDown={event => event.stopPropagation()} onClick={event => event.stopPropagation()}><bdi>{name}</bdi></Link>;
}
