#define _GNU_SOURCE
#include <dlfcn.h>
#include <time.h>
#include <sys/time.h>
#include <stdio.h>
static long off(void){FILE*f=fopen("/tmp/pgsim/offset","r");long o=0;if(f){if(fscanf(f,"%ld",&o)!=1)o=0;fclose(f);}return o;}
int gettimeofday(struct timeval*tv,void*tz){static int(*r)(struct timeval*,void*);if(!r)r=dlsym(RTLD_NEXT,"gettimeofday");int k=r(tv,tz);if(tv)tv->tv_sec+=off();return k;}
int clock_gettime(clockid_t c,struct timespec*t){static int(*r)(clockid_t,struct timespec*);if(!r)r=dlsym(RTLD_NEXT,"clock_gettime");int k=r(c,t);if(c==CLOCK_REALTIME)t->tv_sec+=off();return k;}
time_t time(time_t*p){struct timeval v;gettimeofday(&v,0);if(p)*p=v.tv_sec;return v.tv_sec;}
