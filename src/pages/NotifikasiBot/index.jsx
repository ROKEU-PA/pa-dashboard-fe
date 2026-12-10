import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import PemantauanNotifikasi from "./PemantauanNotifikasi";
import PengaturanNotifikasi from "./PengaturanNotifikasi";
const NotifikasiBot = () => {
  return (
    <Routes>
      <Route
        index
        element={<Navigate to="pemantauan" replace />}
      />
      <Route
        path="pemantauan"
        element={<PemantauanNotifikasi />}
      />
      <Route
        path="pengaturan"
        element={<PengaturanNotifikasi />}
      />
      <Route
        path="*"
        element={<Navigate to="pemantauan" replace />}
      />
    </Routes>
  );
};

export default NotifikasiBot;