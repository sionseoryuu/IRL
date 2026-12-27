# srtla_rec dari fork irlserver (AGPL-3.0). Ganti REF dengan commit tertentu setelah teruji.
FROM debian:bookworm
ARG REF=main
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates git cmake make g++ libspdlog-dev
RUN git clone https://github.com/irlserver/srtla.git /src && cd /src && git checkout $REF && git submodule update --init --recursive \
 && cmake -B build && cmake --build build -j && install "$(find build -type f -name srtla_rec)" /usr/local/bin/srtla_rec
USER nobody
ENTRYPOINT ["srtla_rec"]
