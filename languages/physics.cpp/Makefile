# The OrbitMines physics theories (G, XOR, XOR+XOR) as runs: each gives the same world, ray for ray, in every language.
CC ?= c++
all: G XOR XOR_XOR
G: G.cpp
	$(CC) -O2 -o $@ $<
XOR: XOR.cpp
	$(CC) -O2 -o $@ $<
XOR_XOR: XOR_XOR.cpp
	$(CC) -O2 -o $@ $<
check: all
	./G
	./XOR
	./XOR_XOR
clean:
	rm -f G XOR XOR_XOR
.PHONY: all check clean
