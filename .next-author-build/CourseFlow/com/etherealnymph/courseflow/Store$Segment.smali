.class public final Lcom/etherealnymph/courseflow/Store$Segment;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public end:Ljava/lang/String;

.field public start:Ljava/lang/String;


# direct methods
.method public constructor <init>(Ljava/lang/String;Ljava/lang/String;)V
    .registers 3

    .line 134
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 135
    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    .line 136
    iput-object p2, p0, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    return-void
.end method
