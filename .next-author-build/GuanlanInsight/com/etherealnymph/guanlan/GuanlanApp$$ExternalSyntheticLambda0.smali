.class public final synthetic Lcom/etherealnymph/guanlan/GuanlanApp$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Thread$UncaughtExceptionHandler;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/guanlan/GuanlanApp;

.field public final synthetic f$1:Ljava/lang/Thread$UncaughtExceptionHandler;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/guanlan/GuanlanApp;Ljava/lang/Thread$UncaughtExceptionHandler;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/guanlan/GuanlanApp$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/guanlan/GuanlanApp;

    iput-object p2, p0, Lcom/etherealnymph/guanlan/GuanlanApp$$ExternalSyntheticLambda0;->f$1:Ljava/lang/Thread$UncaughtExceptionHandler;

    return-void
.end method


# virtual methods
.method public final uncaughtException(Ljava/lang/Thread;Ljava/lang/Throwable;)V
    .registers 5

    sget v0, Lcom/etherealnymph/guanlan/GuanlanApp;->$r8$clinit:I

    iget-object v0, p0, Lcom/etherealnymph/guanlan/GuanlanApp$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/guanlan/GuanlanApp;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v1, "uncaught"

    .line 16
    invoke-static {v0, p2, v1}, Lcom/etherealnymph/guanlan/CrashLog;->write(Landroid/content/Context;Ljava/lang/Throwable;Ljava/lang/String;)V

    iget-object p0, p0, Lcom/etherealnymph/guanlan/GuanlanApp$$ExternalSyntheticLambda0;->f$1:Ljava/lang/Thread$UncaughtExceptionHandler;

    if-eqz p0, :cond_14

    .line 18
    invoke-interface {p0, p1, p2}, Ljava/lang/Thread$UncaughtExceptionHandler;->uncaughtException(Ljava/lang/Thread;Ljava/lang/Throwable;)V

    goto :goto_20

    .line 20
    :cond_14
    invoke-static {}, Landroid/os/Process;->myPid()I

    move-result p0

    invoke-static {p0}, Landroid/os/Process;->killProcess(I)V

    const/16 p0, 0xa

    .line 21
    invoke-static {p0}, Ljava/lang/System;->exit(I)V

    :goto_20
    return-void
.end method
