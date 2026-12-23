CREATE TABLE "shared_garages" (
    "code" VARCHAR(10) NOT NULL,
    "selection" VARCHAR(443) NOT NULL,
    CONSTRAINT "shared_garages_pkey" PRIMARY KEY ("code")
);

CREATE UNIQUE INDEX "shared_garages_selection_key" ON "shared_garages"("selection");
