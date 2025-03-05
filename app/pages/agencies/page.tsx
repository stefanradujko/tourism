import AgenciesServer from "@/app/api/agencies/agencies";
import { Suspense } from "react";
import { MultiStepLoader } from "../search-results/loader";
import { Card } from "@mui/material";

export default function Agencies() {
    return (
        <div className="sm:pt-10">
            <AgenciesServer />
        </div>
    );
}