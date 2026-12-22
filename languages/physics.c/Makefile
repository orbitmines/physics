# The OrbitMines physics theories (G, XOR, XOR+XOR) as runs: each gives the same world, ray for ray, in every language.
CC ?= cc
all: G XOR XOR_XOR
G: G.c
	$(CC) -O2 -o $@ $<
XOR: XOR.c
	$(CC) -O2 -o $@ $<
XOR_XOR: XOR_XOR.c
	$(CC) -O2 -o $@ $<
check: all
	./G
	./XOR
	./XOR_XOR
clean:
	rm -f G XOR XOR_XOR
.PHONY: all check clean
