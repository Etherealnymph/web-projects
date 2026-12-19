.class public final synthetic Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Landroid/webkit/JsResult;


# direct methods
.method public synthetic constructor <init>(Landroid/webkit/JsResult;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;->f$0:Landroid/webkit/JsResult;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/content/DialogInterface;I)V
    .registers 3

    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;->f$0:Landroid/webkit/JsResult;

    packed-switch p1, :pswitch_data_14

    goto :goto_10

    .line 1609
    :pswitch_8
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void

    .line 1607
    :pswitch_c
    invoke-virtual {p0}, Landroid/webkit/JsResult;->confirm()V

    return-void

    .line 1591
    :goto_10
    invoke-virtual {p0}, Landroid/webkit/JsResult;->confirm()V

    return-void

    :pswitch_data_14
    .packed-switch 0x0
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method
