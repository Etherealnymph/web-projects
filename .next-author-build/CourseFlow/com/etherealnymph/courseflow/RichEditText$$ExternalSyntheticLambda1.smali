.class public final synthetic Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/Predicate;


# instance fields
.field public final synthetic $r8$classId:I


# direct methods
.method public synthetic constructor <init>(I)V
    .registers 2

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final test(Ljava/lang/Object;)Z
    .registers 2

    iget p0, p0, Lcom/etherealnymph/courseflow/RichEditText$$ExternalSyntheticLambda1;->$r8$classId:I

    const/4 p1, 0x1

    packed-switch p0, :pswitch_data_16

    goto :goto_13

    :pswitch_7
    sget p0, Lcom/etherealnymph/courseflow/RichEditText;->$r8$clinit:I

    return p1

    :pswitch_a
    sget p0, Lcom/etherealnymph/courseflow/RichEditText;->$r8$clinit:I

    return p1

    :pswitch_d
    sget p0, Lcom/etherealnymph/courseflow/RichEditText;->$r8$clinit:I

    return p1

    :pswitch_10
    sget p0, Lcom/etherealnymph/courseflow/RichEditText;->$r8$clinit:I

    return p1

    :goto_13
    sget p0, Lcom/etherealnymph/courseflow/RichEditText;->$r8$clinit:I

    return p1

    :pswitch_data_16
    .packed-switch 0x0
        :pswitch_10
        :pswitch_d
        :pswitch_a
        :pswitch_7
    .end packed-switch
.end method
