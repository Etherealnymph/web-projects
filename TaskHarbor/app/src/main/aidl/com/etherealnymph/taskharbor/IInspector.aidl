package com.etherealnymph.taskharbor;
interface IInspector {
    void destroy() = 16777114;
    String snapshot() = 1;
    String stopOne(String packageName, int pid, int uid) = 2;
}
