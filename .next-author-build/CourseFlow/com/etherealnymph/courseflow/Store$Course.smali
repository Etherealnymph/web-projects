.class public final Lcom/etherealnymph/courseflow/Store$Course;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public code:Ljava/lang/String;

.field public color:I

.field public id:Ljava/lang/String;

.field public location:Ljava/lang/String;

.field public name:Ljava/lang/String;

.field public sessions:Ljava/util/ArrayList;

.field public teachers:Ljava/util/ArrayList;


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 140
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 141
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 142
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    .line 143
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    .line 144
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    .line 145
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    .line 146
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    .line 147
    sget-object v0, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    const/4 v1, 0x0

    aget v0, v0, v1

    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    return-void
.end method
