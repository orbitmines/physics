import random
W=24
def sim(q,c_nb,T=400000,seed=1):
    random.seed(seed)
    dep=[0]*W; dep[0]=dep[5]=1
    Xprev=0; z=qu=made=0; nb_ok=0
    for t in range(T):
        A=0; X=0; arr=[0]*W
        for e in range(W):
            inc = random.random()<q
            if dep[e]:
                if not inc: X+=1
            elif inc: arr[e]=1; A+=1
        blocked = Xprev>0 or random.random() > (1-c_nb)**W
        nd=[0]*W
        if A==0:
            z+=1
            if not blocked: qu+=1; made+=1; nd=[1]*W
        else:
            for e in range(W):
                if arr[e]: nd[(e+12)%W]=1
        dep=nd; Xprev=X
    return z/T, qu/T
for q in [.095,.103,.11]:
    z,qu=sim(q,.0149); print(f"q {q}: P(no arrival) {z:.4f} quiet {qu:.4f} P(not blocked|no arrival) {qu/z:.3f}  mean-field quiet {(1-q*(1-q))**24*(1-q)**24:.4f}")
