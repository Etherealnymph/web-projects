.class public final Lcom/etherealnymph/courseflow/Store$WeekRange;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public end:I

.field public parity:Ljava/lang/String;

.field public start:I


# direct methods
.method public constructor <init>()V
    .registers 2

    .line 160
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const/4 v0, 0x1

    .line 156
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    .line 157
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    const-string v0, "all"

    .line 158
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    return-void
.end method

.method public constructor <init>(IILjava/lang/String;)V
    .registers 4

    .line 162
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 163
    iput p1, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    .line 164
    iput p2, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    .line 165
    iput-object p3, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    return-void
.end method
